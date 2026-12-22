import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Search, Eye, CheckCircle, Loader2, Mail, Phone, User } from "lucide-react";
import { format } from "date-fns";

const ContactEnquiries = () => {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedEnquiry, setSelectedEnquiry] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadEnquiries();
  }, [statusFilter, typeFilter]);

  const loadEnquiries = async () => {
    try {
      let query = supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      if (typeFilter !== "all") {
        query = query.eq("enquiry_type", typeFilter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setEnquiries(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewEnquiry = async (enquiry: any) => {
    setSelectedEnquiry(enquiry);
    setDialogOpen(true);

    // Mark as viewed
    const { data: { user } } = await supabase.auth.getUser();
    await supabase
      .from("enquiries")
      .update({
        last_viewed_by: user?.id,
        last_viewed_at: new Date().toISOString(),
      })
      .eq("id", enquiry.id);
  };

  const handleStatusUpdate = async (enquiryId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("enquiries")
        .update({ status: newStatus })
        .eq("id", enquiryId);

      if (error) throw error;

      toast({
        title: "Status updated",
        description: "Enquiry status has been updated successfully.",
      });

      loadEnquiries();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSendReply = async () => {
    if (!selectedEnquiry || !replyMessage.trim()) return;

    setSending(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase.from("enquiry_responses").insert({
        enquiry_id: selectedEnquiry.id,
        user_id: user?.id,
        message: replyMessage,
        is_internal_note: false,
      });

      if (error) throw error;

      toast({
        title: "Reply sent",
        description: "Your reply has been sent successfully.",
      });

      setReplyMessage("");
      setDialogOpen(false);
      handleStatusUpdate(selectedEnquiry.id, "in_progress");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      new: "default",
      in_progress: "secondary",
      resolved: "outline",
    };
    return (
      <Badge variant={variants[status] || "default"}>
        {status.replace("_", " ").toUpperCase()}
      </Badge>
    );
  };

  const filteredEnquiries = enquiries.filter(
    (enquiry) =>
      enquiry.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enquiry.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enquiry.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Contact Enquiries</h1>
        <p className="text-muted-foreground">
          Manage and respond to customer enquiries from the contact form
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search by name, email, or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="general">General</SelectItem>
            <SelectItem value="product">Product</SelectItem>
            <SelectItem value="order">Order</SelectItem>
            <SelectItem value="custom_size">Custom Size</SelectItem>
            <SelectItem value="complaint">Complaint</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Enquiries List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEnquiries.map((enquiry) => (
            <Card key={enquiry.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg">{enquiry.subject}</h3>
                    {getStatusBadge(enquiry.status)}
                    <Badge variant="outline">{enquiry.enquiry_type}</Badge>
                  </div>

                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {enquiry.full_name}
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {enquiry.email}
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      {enquiry.phone}
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {format(new Date(enquiry.created_at), "MMM dd, yyyy 'at' hh:mm a")}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewEnquiry(enquiry)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  {enquiry.status !== "resolved" && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleStatusUpdate(enquiry.id, "resolved")}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {filteredEnquiries.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No enquiries found</p>
            </div>
          )}
        </div>
      )}

      {/* Enquiry Detail Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedEnquiry?.subject}</DialogTitle>
            <DialogDescription>
              From {selectedEnquiry?.full_name} on{" "}
              {selectedEnquiry &&
                format(new Date(selectedEnquiry.created_at), "MMM dd, yyyy 'at' hh:mm a")}
            </DialogDescription>
          </DialogHeader>

          {selectedEnquiry && (
            <div className="space-y-6">
              {/* Customer Info */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3">Customer Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name:</span>
                    <p className="font-medium">{selectedEnquiry.full_name}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <p className="font-medium">{selectedEnquiry.email}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone:</span>
                    <p className="font-medium">{selectedEnquiry.phone}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <p className="font-medium">{selectedEnquiry.enquiry_type}</p>
                  </div>
                </div>
              </Card>

              {/* Message */}
              <div>
                <h4 className="font-semibold mb-2">Message</h4>
                <Card className="p-4">
                  <p className="whitespace-pre-wrap">{selectedEnquiry.message}</p>
                </Card>
              </div>

              {/* Quick Reply */}
              <div className="space-y-2">
                <h4 className="font-semibold">Send Reply</h4>
                <Textarea
                  placeholder="Type your reply here..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  rows={4}
                />
                <div className="flex justify-end">
                  <Button onClick={handleSendReply} disabled={sending || !replyMessage.trim()}>
                    {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Reply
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

export default ContactEnquiries;
