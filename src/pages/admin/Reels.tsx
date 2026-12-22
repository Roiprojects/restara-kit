import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Trash2, ArrowUp, ArrowDown, Film, ExternalLink, RotateCcw, Edit } from "lucide-react";
import {
  defaultReels,
  extractYouTubeId,
  loadReels,
  saveReels,
  thumbnailFor,
} from "@/data/homeReels";

const Reels = () => {
  const [reels, setReels] = useState<string[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    setReels(loadReels());
  }, []);

  const persist = (next: string[]) => {
    setReels(next);
    saveReels(next);
  };

  const openAdd = () => {
    setEditingIndex(null);
    setInputValue("");
    setDialogOpen(true);
  };

  const openEdit = (idx: number) => {
    setEditingIndex(idx);
    setInputValue(reels[idx]);
    setDialogOpen(true);
  };

  const handleSave = () => {
    const id = extractYouTubeId(inputValue);
    if (!id) {
      toast.error("Enter a valid YouTube Shorts URL or video ID");
      return;
    }
    if (editingIndex === null && reels.includes(id)) {
      toast.error("This reel is already added");
      return;
    }
    const next = [...reels];
    if (editingIndex === null) next.push(id);
    else next[editingIndex] = id;
    persist(next);
    setDialogOpen(false);
    toast.success(editingIndex === null ? "Reel added" : "Reel updated");
  };

  const handleDelete = (idx: number) => {
    if (!confirm("Remove this reel from the homepage?")) return;
    const next = reels.filter((_, i) => i !== idx);
    persist(next);
    toast.success("Reel removed");
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= reels.length) return;
    const next = [...reels];
    [next[idx], next[target]] = [next[target], next[idx]];
    persist(next);
  };

  const handleReset = () => {
    if (!confirm("Reset reels to the default set? This will replace your current list.")) return;
    persist([...defaultReels]);
    toast.success("Reels reset to defaults");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Film className="h-7 w-7 text-primary" />
            Reels
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage YouTube Shorts shown in the homepage Reels section.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAdd}>
                <Plus className="h-4 w-4 mr-2" />
                Add Reel
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingIndex === null ? "Add Reel" : "Edit Reel"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="reel-url">YouTube Shorts URL or Video ID</Label>
                  <Input
                    id="reel-url"
                    placeholder="https://youtube.com/shorts/XgTJ5GTLA7Q"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Paste a Shorts link, watch URL, embed URL, or the 11-character video ID.
                  </p>
                </div>
                {extractYouTubeId(inputValue) && (
                  <div className="rounded-lg overflow-hidden border bg-muted/30">
                    <img
                      src={thumbnailFor(extractYouTubeId(inputValue)!)}
                      alt="Preview"
                      className="w-full aspect-video object-cover"
                    />
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>Save</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {reels.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Film className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No reels yet. Add one to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {reels.map((id, idx) => (
            <Card key={`${id}-${idx}`} className="overflow-hidden group">
              <div
                className="relative bg-muted overflow-hidden"
                style={{ aspectRatio: "9/16" }}
              >
                <img
                  src={thumbnailFor(id)}
                  alt={`Reel ${idx + 1}`}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${id}/0.jpg`;
                  }}
                />
                <div className="absolute top-2 left-2 bg-background/90 backdrop-blur px-2 py-0.5 rounded text-xs font-semibold">
                  #{idx + 1}
                </div>
              </div>
              <CardHeader className="p-3 pb-2">
                <CardTitle className="text-xs font-mono truncate" title={id}>
                  {id}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-0 space-y-2">
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    onClick={() => move(idx, 1)}
                    disabled={idx === reels.length - 1}
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    asChild
                    title="Open on YouTube"
                  >
                    <a
                      href={`https://youtube.com/shorts/${id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 h-8"
                    onClick={() => openEdit(idx)}
                  >
                    <Edit className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="flex-1 h-8"
                    onClick={() => handleDelete(idx)}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reels;