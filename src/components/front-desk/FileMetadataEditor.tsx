'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, X, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface FileMetadataEditorProps {
  fileId: number;
  initialData?: {
    title?: string;
    description?: string;
    tags?: string;
    notes?: string;
  };
  onSave?: () => void;
}

export default function FileMetadataEditor({
  fileId,
  initialData,
  onSave
}: FileMetadataEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    notes: initialData?.notes || '',
  });
  const [tags, setTags] = useState<string[]>(
    initialData?.tags ? JSON.parse(initialData.tags) : []
  );
  const [newTag, setNewTag] = useState('');

  const handleSave = async () => {
    try {
      setLoading(true);

      const response = await fetch(`/api/files/${fileId}/metadata`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          tags
        })
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Metadata updated successfully');
        setIsEditing(false);
        onSave?.();
      } else {
        toast.error(data.error || 'Failed to update metadata');
      }
    } catch (error) {
      console.error('Error saving metadata:', error);
      toast.error('Failed to save metadata');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      title: initialData?.title || '',
      description: initialData?.description || '',
      notes: initialData?.notes || '',
    });
    setTags(initialData?.tags ? JSON.parse(initialData.tags) : []);
    setIsEditing(false);
  };

  const addTag = () => {
    if (newTag.trim() && tags.length < 10) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>File Metadata</CardTitle>
          <CardDescription>Editable file information</CardDescription>
        </div>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>
            Edit Metadata
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {isEditing ? (
          <>
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Purchase Agreement - Condo Unit 12-03"
                maxLength={200}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of this file..."
                rows={3}
                maxLength={1000}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label>Tags (Max 10)</Label>
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="Add a tag..."
                />
                <Button type="button" onClick={addTag} disabled={tags.length >= 10}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(index)}
                      className="hover:text-blue-900"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes or comments..."
                rows={4}
                maxLength={2000}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button onClick={handleSave} disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button variant="outline" onClick={handleCancel} disabled={loading}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Read-only view */}
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Title</Label>
                <p className="text-sm text-foreground mt-1">
                  {formData.title || <span className="text-muted-foreground italic">No title</span>}
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p className="text-sm text-foreground mt-1 whitespace-pre-wrap">
                  {formData.description || <span className="text-muted-foreground italic">No description</span>}
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground">Tags</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {tags.length > 0 ? (
                    tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full"
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground italic">No tags</span>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-muted-foreground">Notes</Label>
                <p className="text-sm text-foreground mt-1 whitespace-pre-wrap">
                  {formData.notes || <span className="text-muted-foreground italic">No notes</span>}
                </p>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
