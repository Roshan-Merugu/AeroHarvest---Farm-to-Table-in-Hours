import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { createRecord, updateRecord } from '@/services/data';
import { useToast } from '@/hooks/use-toast';

export interface ProductFormValues {
  id?: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  displayUnit: string;
  freshnessLabel: string;
  image_url?: string | null;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export function ProductFormDialog({
  open, onOpenChange, initial, farmerId, onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: Partial<ProductFormValues> & { id?: string };
  farmerId: string;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [v, setV] = useState<ProductFormValues>({
    name: '', category: 'Vegetables', price: 0, quantity: 0, displayUnit: 'kg',
    freshnessLabel: 'fresh', image_url: '',
  });

  useEffect(() => {
    if (open) {
      setV({
        id: initial?.id,
        name: initial?.name ?? '',
        category: initial?.category ?? 'Vegetables',
        price: Number(initial?.price ?? 0),
        quantity: Number(initial?.quantity ?? 0),
        displayUnit: initial?.displayUnit ?? 'kg',
        freshnessLabel: initial?.freshnessLabel ?? 'fresh',
        image_url: initial?.image_url ?? '',
      });
    }
  }, [open, initial]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        farmer_id: farmerId,
        name: v.name,
        category: v.category,
        price: v.price,
        quantity: v.quantity,
        image_url: v.image_url || null,
      };
      if (v.id) await updateRecord('products', v.id, payload);
      else await createRecord('products', payload);
      toast({ title: v.id ? 'Listing updated' : 'Listing added' });
      onOpenChange(false);
      onSaved();
    } catch (err: unknown) {
      toast({ title: 'Save failed', description: getErrorMessage(err), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{v.id ? 'Edit Listing' : 'Add Produce Listing'}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Name</Label><Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Category</Label>
              <select className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}>
                <option>Vegetables</option><option>Fruits</option><option>Herbs</option><option>Grains</option>
              </select>
            </div>
            <div><Label>Freshness</Label>
              <select className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={v.freshnessLabel} onChange={(e) => setV({ ...v, freshnessLabel: e.target.value })}>
                <option value="just-harvested">Just harvested</option>
                <option value="fresh">Fresh</option>
                <option value="good">Good</option>
                <option value="aging">Aging</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Price</Label><Input type="number" step="0.01" min="0" value={v.price}
              onChange={(e) => setV({ ...v, price: Number(e.target.value) })} required /></div>
            <div><Label>Quantity</Label><Input type="number" step="0.01" min="0" value={v.quantity}
              onChange={(e) => setV({ ...v, quantity: Number(e.target.value) })} required /></div>
            <div><Label>Unit</Label><Input value={v.displayUnit} onChange={(e) => setV({ ...v, displayUnit: e.target.value })} /></div>
          </div>
          <div><Label>Image URL (optional)</Label><Input value={v.image_url ?? ''}
            onChange={(e) => setV({ ...v, image_url: e.target.value })} placeholder="https://..." /></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
