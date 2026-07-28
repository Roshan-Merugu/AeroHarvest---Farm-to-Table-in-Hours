import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import logo from '@/assets/logo.jpg';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

type AccountType = 'farmer' | 'restaurant';

const Signup = () => {
  const [accountType, setAccountType] = useState<AccountType>('restaurant');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', businessName: '', location: '', password: '', confirmPassword: '',
  });
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signUp, user } = useAuth();

  useEffect(() => { if (user) navigate('/dashboard', { replace: true }); }, [user, navigate]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast({ title: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    setLoading(true);
    const { error, needsEmailConfirmation } = await signUp({
      email: form.email,
      password: form.password,
      name: form.name,
      phone: form.phone,
      businessName: form.businessName,
      location: form.location,
      role: accountType,
    });
    setLoading(false);
    if (error) {
      toast({ title: 'Sign up failed', description: error.message, variant: 'destructive' });
      return;
    }
    if (needsEmailConfirmation) {
      toast({ title: 'Check your email', description: 'Confirm your account before signing in.' });
      navigate('/login');
      return;
    }
    toast({ title: 'Account created!', description: 'Welcome to AeroHarvest.' });
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient items-center justify-center p-12">
        <div className="max-w-md text-primary-foreground">
          <h2 className="font-heading text-4xl font-bold mb-6">Join AeroHarvest Today</h2>
          <p className="text-primary-foreground/80 text-lg leading-relaxed">
            Whether you're a farmer looking to reach more buyers or a restaurant seeking the freshest produce - we've got you covered.
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <img src={logo} alt="AeroHarvest AI logo" className="h-9 w-9 rounded-lg object-cover" />
            <span className="font-heading text-xl font-bold text-foreground">
              Aero<span className="text-primary">Harvest</span>
            </span>
          </Link>

          <h1 className="font-heading text-2xl font-bold text-foreground mb-2">Create your account</h1>
          <p className="text-muted-foreground mb-6">Start your journey with AeroHarvest.</p>

          <div className="flex rounded-lg border border-border p-1 mb-6">
            {(['farmer', 'restaurant'] as const).map((type) => (
              <button key={type} type="button" onClick={() => setAccountType(type)}
                className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                  accountType === type ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}>
                {type === 'farmer' ? 'Farmer' : 'Restaurant'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={form.name} onChange={set('name')} placeholder="John Doe" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="+65 9123 4567" required className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="businessName">{accountType === 'farmer' ? 'Farm Name' : 'Restaurant Name'}</Label>
              <Input id="businessName" value={form.businessName} onChange={set('businessName')}
                placeholder={accountType === 'farmer' ? 'Green Valley Farm' : 'Urban Plate'} required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={form.location} onChange={set('location')} placeholder="City, Country" required className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative mt-1">
                  <Input id="password" type={showPassword ? 'text' : 'password'} value={form.password}
                    onChange={set('password')} placeholder="********" required minLength={6} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input id="confirmPassword" type="password" value={form.confirmPassword}
                  onChange={set('confirmPassword')} placeholder="********" required className="mt-1" />
              </div>
            </div>
            <div className="flex items-start gap-2 pt-1">
              <input type="checkbox" id="terms" required className="mt-1 accent-primary" />
              <Label htmlFor="terms" className="text-sm text-muted-foreground font-normal">
                I agree to the <a href="#" className="text-primary hover:underline">Terms</a> and{' '}
                <a href="#" className="text-primary hover:underline">Privacy Policy</a>
              </Label>
            </div>
            <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
