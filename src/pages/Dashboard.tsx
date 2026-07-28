import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home, Package, ShoppingCart, Truck, BarChart3, Settings,
  Bell, Search, Sun, Moon, Menu, LogOut, Plus, Pencil, Trash2,
} from 'lucide-react';
import logoImg from '@/assets/logo.jpg';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useTheme } from '@/hooks/useTheme';
import { useAuth, Role } from '@/contexts/AuthContext';
import { getAll, deleteRecord, createRecord } from '@/services/data';
import { ProductFormDialog } from '@/components/dashboard/ProductFormDialog';
import { useToast } from '@/hooks/use-toast';

const sidebarLinks: Record<Role, { label: string; icon: React.ElementType; id: string }[]> = {
  farmer: [
    { label: 'Overview', icon: Home, id: 'overview' },
    { label: 'My Listings', icon: Package, id: 'listings' },
    { label: 'Orders', icon: ShoppingCart, id: 'orders' },
    { label: 'Deliveries', icon: Truck, id: 'deliveries' },
    { label: 'Settings', icon: Settings, id: 'settings' },
  ],
  restaurant: [
    { label: 'Overview', icon: Home, id: 'overview' },
    { label: 'Browse Produce', icon: Package, id: 'browse' },
    { label: 'My Orders', icon: ShoppingCart, id: 'orders' },
    { label: 'Deliveries', icon: Truck, id: 'deliveries' },
    { label: 'Settings', icon: Settings, id: 'settings' },
  ],
  admin: [
    { label: 'Overview', icon: Home, id: 'overview' },
    { label: 'Produce', icon: Package, id: 'browse' },
    { label: 'All Orders', icon: ShoppingCart, id: 'orders' },
    { label: 'Deliveries', icon: Truck, id: 'deliveries' },
    { label: 'Settings', icon: Settings, id: 'settings' },
  ],
};

const statusColors: Record<string, string> = {
  pending: 'bg-warning/15 text-warning border-warning/30',
  confirmed: 'bg-info/15 text-info border-info/30',
  'in-transit': 'bg-secondary/15 text-secondary border-secondary/30',
  delivered: 'bg-success/15 text-success border-success/30',
  cancelled: 'bg-destructive/15 text-destructive border-destructive/30',
};

const freshnessColors: Record<string, string> = {
  'just-harvested': 'bg-success/15 text-success border-success/30',
  fresh: 'bg-primary/15 text-primary border-primary/30',
  good: 'bg-warning/15 text-warning border-warning/30',
  aging: 'bg-destructive/15 text-destructive border-destructive/30',
};

const DEFAULT_PRODUCT_UNIT = 'kg';
const DEFAULT_PRODUCT_FRESHNESS = 'fresh';

interface Product {
  id: string; farmer_id: string; name: string; category: string;
  price: number; quantity: number; image_url: string | null; created_at?: string;
}

interface Order {
  id: string; restaurant_id: string; status: string; total_price: number;
  created_at: string;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

const Dashboard = () => {
  const { user, profile, role, signOut, loading } = useAuth();
  const [activeView, setActiveView] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { isDark, toggle: toggleTheme } = useTheme();
  const navigate = useNavigate();

  if (loading || !role) {
    return <div className="flex h-screen items-center justify-center text-muted-foreground">Loading dashboard...</div>;
  }

  const links = sidebarLinks[role];

  const logout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0 lg:w-16'} flex-shrink-0 border-r border-border bg-sidebar transition-all duration-300 overflow-hidden`}>
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center gap-2 px-4 border-b border-sidebar-border">
            <img src={logoImg} alt="AeroHarvest" className="h-8 w-8 rounded-lg object-cover flex-shrink-0" />
            {sidebarOpen && (
              <span className="font-heading text-lg font-bold text-sidebar-foreground whitespace-nowrap">
                Aero<span className="text-sidebar-primary">Harvest</span>
              </span>
            )}
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {links.map((link) => (
              <button key={link.id} onClick={() => setActiveView(link.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  activeView === link.id ? 'bg-sidebar-accent text-sidebar-primary' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                }`}>
                <link.icon className="h-4 w-4 flex-shrink-0" />
                {sidebarOpen && <span>{link.label}</span>}
              </button>
            ))}
          </nav>
          <div className="p-3 border-t border-sidebar-border">
            <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors">
              <LogOut className="h-4 w-4 flex-shrink-0" />
              {sidebarOpen && <span>Log Out</span>}
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-border px-4 lg:px-6 bg-background flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-muted-foreground hover:text-foreground">
              <Menu className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <Bell className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-border">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                {(profile?.name ?? user?.email ?? '?')[0].toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-foreground">{profile?.name ?? user?.email}</p>
                <p className="text-xs text-muted-foreground capitalize">{role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {activeView === 'overview' && <OverviewView role={role} />}
          {activeView === 'listings' && role === 'farmer' && <FarmerListingsView farmerId={user!.id} />}
          {activeView === 'browse' && <BrowseProduceView role={role} />}
          {activeView === 'orders' && <OrdersView role={role} />}
          {activeView === 'deliveries' && (
            <EmptyState icon={Truck} title="Deliveries" desc="Drone delivery tracking will appear here once orders are in transit." />
          )}
          {activeView === 'settings' && (
            <EmptyState icon={Settings} title="Settings" desc="Profile and preferences coming soon." />
          )}
        </main>
      </div>
    </div>
  );
};

function EmptyState({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <div className="text-center py-20 text-muted-foreground">
      <Icon className="h-12 w-12 mx-auto mb-4 opacity-40" />
      <p className="font-heading font-semibold text-foreground">{title}</p>
      <p className="text-sm">{desc}</p>
    </div>
  );
}

function OverviewView({ role }: { role: Role }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [p, o] = await Promise.all([
          getAll<Product>('products', { column: 'created_at' }),
          getAll<Order>('orders', { column: 'created_at' }),
        ]);
        setProducts(p); setOrders(o);
      } finally { setLoading(false); }
    })();
  }, []);

  const revenue = orders.reduce((s, o) => s + Number(o.total_price || 0), 0);
  const cards = [
    { label: 'Active Listings', value: products.length, icon: Package, color: 'text-primary' },
    { label: role === 'admin' ? 'Total Orders' : 'Orders', value: orders.length, icon: ShoppingCart, color: 'text-secondary' },
    { label: 'Pending', value: orders.filter(o => o.status === 'pending').length, icon: Truck, color: 'text-warning' },
    { label: 'Revenue', value: `$${revenue.toFixed(2)}`, icon: BarChart3, color: 'text-success' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1 capitalize">{role} dashboard - live data from your workspace.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">{c.label}</span>
              <c.icon className={`h-5 w-5 ${c.color}`} />
            </div>
            <p className="font-heading text-3xl font-bold text-foreground">{loading ? '-' : c.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-heading text-lg font-semibold text-foreground">Recent Orders</h2>
        </div>
        {loading ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">No orders yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Order ID</th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Amount</th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="border-b border-border last:border-0">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">#{o.id.slice(0, 8)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">${Number(o.total_price).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={`text-xs ${statusColors[o.status] ?? ''}`}>{o.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function FarmerListingsView({ farmerId }: { farmerId: string }) {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAll<Product>('products', { filters: { farmer_id: farmerId }, column: 'created_at' });
      setItems(data);
    } catch (e: unknown) {
      toast({ title: 'Failed to load listings', description: getErrorMessage(e), variant: 'destructive' });
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [farmerId]);

  const remove = async (id: string) => {
    if (!confirm('Delete this listing?')) return;
    try {
      await deleteRecord('products', id);
      toast({ title: 'Listing deleted' });
      load();
    } catch (e: unknown) {
      toast({ title: 'Delete failed', description: getErrorMessage(e), variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">My Listings</h1>
          <p className="text-muted-foreground mt-1">Manage your produce listings.</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" /> Add Listing
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground text-sm">Loading...</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="font-heading font-semibold text-foreground">No listings yet</p>
          <p className="text-sm text-muted-foreground mt-1">Click "Add Listing" to publish your first produce.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <div key={p.id} className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading font-semibold text-foreground">{p.name}</h3>
                <Badge variant="outline" className={`text-xs ${freshnessColors[DEFAULT_PRODUCT_FRESHNESS] ?? ''}`}>
                  {DEFAULT_PRODUCT_FRESHNESS}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Category: {p.category}</p>
              <p className="text-sm text-muted-foreground mb-1">Quantity: {p.quantity} {DEFAULT_PRODUCT_UNIT}</p>
              <p className="text-sm font-medium text-foreground">${Number(p.price).toFixed(2)}/{DEFAULT_PRODUCT_UNIT}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1"
                  onClick={() => { setEditing(p); setDialogOpen(true); }}>
                  <Pencil className="h-3 w-3 mr-1" /> Edit
                </Button>
                <Button variant="outline" size="sm" className="flex-1 text-destructive hover:text-destructive"
                  onClick={() => remove(p.id)}>
                  <Trash2 className="h-3 w-3 mr-1" /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editing ?? undefined}
        farmerId={farmerId}
        onSaved={load}
      />
    </div>
  );
}

function BrowseProduceView({ role }: { role: Role }) {
  const { user } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [page, setPage] = useState(0);
  const pageSize = 9;
  const { toast } = useToast();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await getAll<Product>('products', { column: 'created_at' });
        setItems(data);
      } catch (e: unknown) {
        toast({ title: 'Failed to load produce', description: getErrorMessage(e), variant: 'destructive' });
      } finally { setLoading(false); }
    })();
  }, []);

  const filtered = useMemo(() => {
    return items.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (query && !p.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [items, query, category]);

  const paged = filtered.slice(page * pageSize, (page + 1) * pageSize);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const order = async (p: Product) => {
    if (role !== 'restaurant' || !user) {
      toast({ title: 'Only restaurants can place orders' });
      return;
    }
    try {
      const qty = 1;
      const total = Number(p.price) * qty;
      const newOrder = await createRecord<Order>('orders', {
        restaurant_id: user.id, status: 'pending', total_price: total,
      });
      await createRecord('order_items', {
        order_id: newOrder.id, product_id: p.id, quantity: qty, price: p.price,
      });
      toast({ title: 'Order placed', description: `${p.name} x ${qty} - $${total.toFixed(2)}` });
    } catch (e: unknown) {
      toast({ title: 'Order failed', description: getErrorMessage(e), variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Browse Produce</h1>
        <p className="text-muted-foreground mt-1">Find the freshest produce from local farmers.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search produce..." value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }} className="pl-9" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', 'Vegetables', 'Fruits', 'Herbs', 'Grains'].map((c) => (
            <Button key={c} variant={category === c ? 'default' : 'outline'} size="sm"
              onClick={() => { setCategory(c); setPage(0); }}
              className={category === c ? 'bg-primary text-primary-foreground' : ''}>
              {c}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground text-sm">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="font-heading font-semibold text-foreground">No produce found</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paged.map((p) => (
              <div key={p.id} className="rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-all">
                <div className="h-32 bg-hero-subtle flex items-center justify-center">
                  <Package className="h-10 w-10 text-primary/60" />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-heading font-semibold text-foreground">{p.name}</h3>
                    <Badge variant="outline" className={`text-xs ${freshnessColors[DEFAULT_PRODUCT_FRESHNESS] ?? ''}`}>
                      {DEFAULT_PRODUCT_FRESHNESS}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{p.category} - {p.quantity} {DEFAULT_PRODUCT_UNIT} available</p>
                  <div className="flex items-center justify-between mt-4">
                    <p className="font-heading text-lg font-bold text-foreground">
                      ${Number(p.price).toFixed(2)}
                      <span className="text-sm font-normal text-muted-foreground">/{DEFAULT_PRODUCT_UNIT}</span>
                    </p>
                    {role === 'restaurant' && (
                      <Button size="sm" onClick={() => order(p)}
                        className="bg-primary text-primary-foreground hover:bg-primary/90">Order</Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm text-muted-foreground">Page {page + 1} of {pages}</span>
              <Button variant="outline" size="sm" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function OrdersView({ role }: { role: Role }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const data = await getAll<Order>('orders', { column: 'created_at' });
        setOrders(data);
      } catch (e: unknown) {
        toast({ title: 'Failed to load orders', description: getErrorMessage(e), variant: 'destructive' });
      } finally { setLoading(false); }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          {role === 'admin' ? 'All Orders' : 'My Orders'}
        </h1>
        <p className="text-muted-foreground mt-1">Track and manage orders.</p>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-muted-foreground text-sm">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground text-sm">No orders yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left bg-muted/30">
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Order</th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Amount</th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Created</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">#{o.id.slice(0, 8)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">${Number(o.total_price).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={`text-xs ${statusColors[o.status] ?? ''}`}>{o.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{new Date(o.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
