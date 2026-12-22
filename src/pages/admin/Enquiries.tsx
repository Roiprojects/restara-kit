import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Eye, CheckCircle, X, FileText, Image as ImageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FileUpload, UploadedFile } from "@/components/FileUpload";

interface Enquiry {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  enquiry_type: string;
  created_at: string;
}

interface EnquiryResponse {
  id: string;
  message: string;
  is_internal_note: boolean;
  created_at: string;
}

interface Attachment {
  id: string;
  file_url: string;
  file_name: string;
  file_type: string;
  created_at: string;
}

const Enquiries = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [responses, setResponses] = useState<EnquiryResponse[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [responseMessage, setResponseMessage] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  useEffect(() => {
    loadEnquiries();
  }, [filterStatus]);

  const loadEnquiries = async () => {
    try {
      let query = supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });

      if (filterStatus !== "all") {
        query = query.eq("status", filterStatus);
      }

      const { data, error } = await query;

      if (error) throw error;
      setEnquiries(data || []);
    } catch (error) {
      console.error("Error loading enquiries:", error);
      toast.error("Failed to load enquiries");
    } finally {
      setLoading(false);
    }
  };

  const loadResponses = async (enquiryId: string) => {
    try {
      const { data, error } = await supabase
        .from("enquiry_responses")
        .select("*")
        .eq("enquiry_id", enquiryId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      setResponses(data || []);

      // Load attachments
      const { data: attachData, error: attachError } = await supabase
        .from("enquiry_attachments")
        .select("*")
        .eq("enquiry_id", enquiryId)
        .order("created_at", { ascending: true });

      if (attachError) throw attachError;
      setAttachments(attachData || []);
    } catch (error) {
      console.error("Error loading responses:", error);
      toast.error("Failed to load responses");
    }
  };

  const handleViewEnquiry = async (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    await loadResponses(enquiry.id);
    setDialogOpen(true);
  };

  const handleUpdateStatus = async (enquiryId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("enquiries")
        .update({ 
          status: newStatus,
          resolved_at: newStatus === "resolved" ? new Date().toISOString() : null
        })
        .eq("id", enquiryId);

      if (error) throw error;
      toast.success("Status updated successfully");
      loadEnquiries();
      if (selectedEnquiry && selectedEnquiry.id === enquiryId) {
        setSelectedEnquiry({ ...selectedEnquiry, status: newStatus });
      }
    } catch (error: any) {
      console.error("Error updating status:", error);
      toast.error(error.message || "Failed to update status");
    }
  };

  const handleSubmitResponse = async () => {
    if (!selectedEnquiry || !responseMessage.trim()) return;

    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("Not authenticated");

      const { data: response, error } = await supabase
        .from("enquiry_responses")
        .insert([{
          enquiry_id: selectedEnquiry.id,
          user_id: userData.user.id,
          message: responseMessage,
          is_internal_note: isInternalNote,
        }])
        .select()
        .single();

      if (error) throw error;

      // Upload attachments if any
      if (uploadedFiles.length > 0) {
        const attachmentData = uploadedFiles.map((file) => ({
          enquiry_id: selectedEnquiry.id,
          response_id: response.id,
          file_url: file.url,
          file_name: file.name,
          file_size: file.size,
          file_type: file.type,
          uploaded_by: userData.user.id,
        }));

        const { error: attachError } = await supabase
          .from("enquiry_attachments")
          .insert(attachmentData);

        if (attachError) throw attachError;
      }

      toast.success("Response added successfully");
      setResponseMessage("");
      setIsInternalNote(false);
      setUploadedFiles([]);
      await loadResponses(selectedEnquiry.id);

      // Auto-update status to in_progress
      if (selectedEnquiry.status === "new") {
        await handleUpdateStatus(selectedEnquiry.id, "in_progress");
      }
    } catch (error: any) {
      console.error("Error adding response:", error);
      toast.error(error.message || "Failed to add response");
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "destructive";
      case "high": return "default";
      case "medium": return "secondary";
      default: return "outline";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new": return "destructive";
      case "assigned": return "default";
      case "in_progress": return "default";
      case "resolved": return "secondary";
      case "closed": return "outline";
      default: return "outline";
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Customer Enquiries</h2>
          <p className="text-muted-foreground">Manage and respond to customer enquiries</p>
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="assigned">Assigned</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {enquiries.map((enquiry) => (
          <Card key={enquiry.id}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-medium">{enquiry.subject}</h3>
                    <Badge variant={getStatusColor(enquiry.status)}>{enquiry.status}</Badge>
                    <Badge variant={getPriorityColor(enquiry.priority)}>{enquiry.priority}</Badge>
                    <Badge variant="outline" className="capitalize">{enquiry.enquiry_type.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">{enquiry.full_name} • {enquiry.email} • {enquiry.phone}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2">{enquiry.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(enquiry.created_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={enquiry.status} onValueChange={(value) => handleUpdateStatus(enquiry.id, value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="assigned">Assigned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={() => handleViewEnquiry(enquiry)}>
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {enquiries.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">No enquiries found</p>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Enquiry Details</DialogTitle>
          </DialogHeader>
          {selectedEnquiry && (
            <div className="space-y-4">
              <div className="grid gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusColor(selectedEnquiry.status)}>{selectedEnquiry.status}</Badge>
                  <Badge variant={getPriorityColor(selectedEnquiry.priority)}>{selectedEnquiry.priority}</Badge>
                </div>
                <h3 className="text-xl font-semibold">{selectedEnquiry.subject}</h3>
                <p className="text-sm text-muted-foreground">
                  {selectedEnquiry.full_name} • {selectedEnquiry.email} • {selectedEnquiry.phone}
                </p>
                <p className="text-sm border-l-4 border-primary pl-4 py-2 bg-muted">{selectedEnquiry.message}</p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Responses</h4>
                {responses.map((response) => (
                  <div key={response.id} className={`p-3 rounded ${response.is_internal_note ? 'bg-yellow-50 border border-yellow-200' : 'bg-blue-50 border border-blue-200'}`}>
                    {response.is_internal_note && <Badge variant="outline" className="mb-1">Internal Note</Badge>}
                    <p className="text-sm">{response.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(response.created_at).toLocaleString()}</p>
                  </div>
                ))}
                {responses.length === 0 && (
                  <p className="text-sm text-muted-foreground">No responses yet</p>
                )}
              </div>

              {attachments.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Attachments</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {attachments.map((attachment) => (
                      <a
                        key={attachment.id}
                        href={attachment.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 border rounded hover:bg-accent"
                      >
                        {attachment.file_type.startsWith('image/') ? (
                          <ImageIcon className="h-4 w-4" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                        <span className="text-sm truncate">{attachment.file_name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="font-medium">Add Response</h4>
                <Textarea
                  value={responseMessage}
                  onChange={(e) => setResponseMessage(e.target.value)}
                  placeholder="Type your response..."
                  rows={4}
                />
                <FileUpload onFilesUploaded={setUploadedFiles} maxFiles={5} />
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="internal"
                    checked={isInternalNote}
                    onChange={(e) => setIsInternalNote(e.target.checked)}
                  />
                  <label htmlFor="internal" className="text-sm">Internal Note (not visible to customer)</label>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSubmitResponse}>Send Response</Button>
                  <Button variant="outline" onClick={() => handleUpdateStatus(selectedEnquiry.id, "resolved")}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark as Resolved
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Enquiries;