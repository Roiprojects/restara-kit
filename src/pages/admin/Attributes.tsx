import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Tag } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface MasterAttribute {
  id: string;
  name: string;
  slug: string;
  type: string;
  display_order: number;
  is_active: boolean;
}

interface AttributeValue {
  id: string;
  attribute_id: string;
  value: string;
  display_order: number;
  is_active: boolean;
}

const Attributes = () => {
  const [attributes, setAttributes] = useState<MasterAttribute[]>([]);
  const [attributeValues, setAttributeValues] = useState<AttributeValue[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [valueDialogOpen, setValueDialogOpen] = useState(false);
  const [selectedAttribute, setSelectedAttribute] = useState<MasterAttribute | null>(null);
  const [editingAttribute, setEditingAttribute] = useState<MasterAttribute | null>(null);
  const [editingValue, setEditingValue] = useState<AttributeValue | null>(null);
  
  const [attributeForm, setAttributeForm] = useState({
    name: "",
    slug: "",
    type: "other",
    display_order: 0,
    is_active: true,
  });

  const [valueForm, setValueForm] = useState({
    value: "",
    display_order: 0,
    is_active: true,
  });

  useEffect(() => {
    loadAttributes();
  }, []);

  const loadAttributes = async () => {
    try {
      const { data, error } = await supabase
        .from("master_attributes")
        .select("*")
        .order("display_order");

      if (error) throw error;
      setAttributes(data || []);
    } catch (error) {
      console.error("Error loading attributes:", error);
      toast.error("Failed to load attributes");
    } finally {
      setLoading(false);
    }
  };

  const loadAttributeValues = async (attributeId: string) => {
    try {
      const { data, error } = await supabase
        .from("master_attribute_values")
        .select("*")
        .eq("attribute_id", attributeId)
        .order("display_order");

      if (error) throw error;
      setAttributeValues(data || []);
    } catch (error) {
      console.error("Error loading attribute values:", error);
      toast.error("Failed to load attribute values");
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  };

  const handleSubmitAttribute = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const dataToSubmit = {
        ...attributeForm,
        slug: attributeForm.slug || generateSlug(attributeForm.name),
      };

      if (editingAttribute) {
        const { error } = await supabase
          .from("master_attributes")
          .update(dataToSubmit)
          .eq("id", editingAttribute.id);

        if (error) throw error;
        toast.success("Attribute updated successfully");
      } else {
        const { error } = await supabase
          .from("master_attributes")
          .insert([dataToSubmit]);

        if (error) throw error;
        toast.success("Attribute created successfully");
      }

      setDialogOpen(false);
      setEditingAttribute(null);
      setAttributeForm({ name: "", slug: "", type: "other", display_order: 0, is_active: true });
      loadAttributes();
    } catch (error: any) {
      console.error("Error saving attribute:", error);
      toast.error(error.message || "Failed to save attribute");
    }
  };

  const handleSubmitValue = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedAttribute) return;

    try {
      const dataToSubmit = {
        ...valueForm,
        attribute_id: selectedAttribute.id,
      };

      if (editingValue) {
        const { error } = await supabase
          .from("master_attribute_values")
          .update(dataToSubmit)
          .eq("id", editingValue.id);

        if (error) throw error;
        toast.success("Value updated successfully");
      } else {
        const { error } = await supabase
          .from("master_attribute_values")
          .insert([dataToSubmit]);

        if (error) throw error;
        toast.success("Value created successfully");
      }

      setValueDialogOpen(false);
      setEditingValue(null);
      setValueForm({ value: "", display_order: 0, is_active: true });
      loadAttributeValues(selectedAttribute.id);
    } catch (error: any) {
      console.error("Error saving value:", error);
      toast.error(error.message || "Failed to save value");
    }
  };

  const handleDeleteAttribute = async (id: string) => {
    if (!confirm("Are you sure? This will delete all associated values.")) return;

    try {
      const { error } = await supabase
        .from("master_attributes")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Attribute deleted successfully");
      loadAttributes();
    } catch (error: any) {
      console.error("Error deleting attribute:", error);
      toast.error(error.message || "Failed to delete attribute");
    }
  };

  const handleDeleteValue = async (id: string) => {
    if (!confirm("Are you sure you want to delete this value?")) return;

    try {
      const { error } = await supabase
        .from("master_attribute_values")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Value deleted successfully");
      if (selectedAttribute) loadAttributeValues(selectedAttribute.id);
    } catch (error: any) {
      console.error("Error deleting value:", error);
      toast.error(error.message || "Failed to delete value");
    }
  };

  const handleManageValues = async (attribute: MasterAttribute) => {
    setSelectedAttribute(attribute);
    await loadAttributeValues(attribute.id);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Master Attributes</h2>
          <p className="text-muted-foreground">Manage reusable product attributes</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingAttribute(null); setAttributeForm({ name: "", slug: "", type: "other", display_order: 0, is_active: true }); }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Attribute
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingAttribute ? "Edit Attribute" : "Add New Attribute"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmitAttribute} className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={attributeForm.name}
                  onChange={(e) => setAttributeForm({ ...attributeForm, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="type">Type</Label>
                <Select value={attributeForm.type} onValueChange={(value) => setAttributeForm({ ...attributeForm, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="size">Size</SelectItem>
                    <SelectItem value="thickness">Thickness</SelectItem>
                    <SelectItem value="firmness">Firmness</SelectItem>
                    <SelectItem value="material">Material</SelectItem>
                    <SelectItem value="color">Color</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="display_order">Display Order</Label>
                <Input
                  id="display_order"
                  type="number"
                  value={attributeForm.display_order}
                  onChange={(e) => setAttributeForm({ ...attributeForm, display_order: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="is_active"
                  checked={attributeForm.is_active}
                  onCheckedChange={(checked) => setAttributeForm({ ...attributeForm, is_active: checked })}
                />
                <Label htmlFor="is_active">Active</Label>
              </div>
              <Button type="submit" className="w-full">
                {editingAttribute ? "Update Attribute" : "Create Attribute"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {attributes.map((attr) => (
          <Card key={attr.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{attr.name}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={attr.is_active ? "default" : "secondary"}>
                    {attr.is_active ? "Active" : "Inactive"}
                  </Badge>
                  <Button variant="ghost" size="icon" onClick={() => { setEditingAttribute(attr); setAttributeForm({ name: attr.name, slug: attr.slug, type: attr.type, display_order: attr.display_order, is_active: attr.is_active }); setDialogOpen(true); }}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteAttribute(attr.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Type: <span className="capitalize">{attr.type}</span></p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => handleManageValues(attr)}
                >
                  Manage Values
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedAttribute && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Values for: {selectedAttribute.name}</CardTitle>
              <Dialog open={valueDialogOpen} onOpenChange={setValueDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => { setEditingValue(null); setValueForm({ value: "", display_order: 0, is_active: true }); }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Value
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingValue ? "Edit Value" : "Add New Value"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmitValue} className="space-y-4">
                    <div>
                      <Label htmlFor="value">Value *</Label>
                      <Input
                        id="value"
                        value={valueForm.value}
                        onChange={(e) => setValueForm({ ...valueForm, value: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="val_display_order">Display Order</Label>
                      <Input
                        id="val_display_order"
                        type="number"
                        value={valueForm.display_order}
                        onChange={(e) => setValueForm({ ...valueForm, display_order: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        id="val_is_active"
                        checked={valueForm.is_active}
                        onCheckedChange={(checked) => setValueForm({ ...valueForm, is_active: checked })}
                      />
                      <Label htmlFor="val_is_active">Active</Label>
                    </div>
                    <Button type="submit" className="w-full">
                      {editingValue ? "Update Value" : "Create Value"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {attributeValues.map((val) => (
                <div key={val.id} className="flex items-center gap-1 bg-muted px-3 py-1 rounded">
                  <span>{val.value}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setEditingValue(val); setValueForm({ value: val.value, display_order: val.display_order, is_active: val.is_active }); setValueDialogOpen(true); }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteValue(val.id)}>
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>
              ))}
              {attributeValues.length === 0 && (
                <p className="text-sm text-muted-foreground">No values added yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Attributes;