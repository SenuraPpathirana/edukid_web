import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  User, Mail, Globe, CreditCard, XCircle, AlertTriangle,
  LogOut, Loader2, ChevronRight, Check, CalendarDays, RefreshCw, Trash2, Phone, MapPin, ArrowLeft,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { userService, type UserProfile } from '@/services/user.service';
import { subscriptionsService, type Subscription } from '@/services/subscriptions.service';
import { kidsService, type KidProfile } from '@/services/kids.service';
import { tokenService } from '@/services/auth.service';
import { useToast } from '@/hooks/use-toast';

const CANCEL_REASONS = [
  'Too expensive', 'Not using it enough', 'Missing features I need',
  'My child lost interest', 'Switching to another service', 'Technical issues', 'Other',
];

const ParentProfile: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Edit Name
  const [nameDialog, setNameDialog] = useState(false);
  const [editFname, setEditFname] = useState('');
  const [editLname, setEditLname] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);

  // Edit Gender
  const [genderDialog, setGenderDialog] = useState(false);
  const [editGender, setEditGender] = useState('');
  const [isSavingGender, setIsSavingGender] = useState(false);

  // Edit Mobile Number
  const [mobileDialog, setMobileDialog] = useState(false);
  const [editContactNumber, setEditContactNumber] = useState('');
  const [isSavingMobile, setIsSavingMobile] = useState(false);

  // Edit Address
  const [addressDialog, setAddressDialog] = useState(false);
  const [editAddress, setEditAddress] = useState('');
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  // Report Error
  const [reportDialog, setReportDialog] = useState(false);
  const [errorSubject, setErrorSubject] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSendingReport, setIsSendingReport] = useState(false);

  // Subscription Details
  const [subDetailsDialog, setSubDetailsDialog] = useState(false);
  const [subscriptionKids, setSubscriptionKids] = useState<any[]>([]);
  const [allSubscriptions, setAllSubscriptions] = useState<any[]>([]);

  // Cancel Subscription
  const [cancelDialog, setCancelDialog] = useState(false);
  const [cancelStep, setCancelStep] = useState<1 | 2 | 3>(1);
  const [cancelReason, setCancelReason] = useState('');
  const [kids, setKids] = useState<KidProfile[]>([]);
  const [selectedKidsToCancel, setSelectedKidsToCancel] = useState<Set<string>>(new Set());
  const [activeSubscription, setActiveSubscription] = useState<Subscription | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh profile when returning from language selection
  useEffect(() => {
    if (location.state?.languageUpdated) {
      fetchUserProfile();
      window.history.replaceState({}, document.title);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      const response = await userService.getProfile();
      setUser(response.user);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to load profile', variant: 'destructive' });
      if (error.status === 401) { tokenService.logout(); navigate('/login'); }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggingOut(true);
    tokenService.logout();
    toast({ title: 'Logged Out', description: 'You have been successfully logged out' });
    setTimeout(() => navigate('/auth'), 500);
  };

  const getLanguageName = (code?: string) => {
    const map: Record<string, string> = { en: 'English', English: 'English', si: 'Sinhala', Sinhala: 'Sinhala', ta: 'Tamil', Tamil: 'Tamil' };
    return map[code || 'en'] || code || 'English';
  };

  // ── Edit Name ─────────────────────────────────────────────
  const openEditName = () => { 
    setEditFname(user?.fname || ''); 
    setEditLname(user?.lname || ''); 
    setNameDialog(true); 
  };

  const handleNameSave = async () => {
    if (!editFname.trim() || !editLname.trim()) { 
      toast({ title: 'Validation Error', description: 'First and last name are required', variant: 'destructive' }); 
      return; 
    }
    setIsSavingName(true);
    try {
      const response = await userService.updateProfile({ 
        fname: editFname.trim(), 
        lname: editLname.trim()
      });
      setUser(response.user); 
      setNameDialog(false);
      toast({ title: 'Name Updated', description: 'Your name has been updated successfully' });
    } catch (error: any) {
      toast({ title: 'Update Failed', description: error.message, variant: 'destructive' });
    } finally { setIsSavingName(false); }
  };

  // ── Edit Gender ───────────────────────────────────────────
  const openEditGender = () => { 
    setEditGender(user?.gender || ''); 
    setGenderDialog(true); 
  };

  const handleGenderSave = async () => {
    setIsSavingGender(true);
    try {
      const response = await userService.updateProfile({ 
        gender: editGender.trim() || undefined
      });
      setUser(response.user); 
      setGenderDialog(false);
      toast({ title: 'Gender Updated', description: 'Your gender has been updated successfully' });
    } catch (error: any) {
      toast({ title: 'Update Failed', description: error.message, variant: 'destructive' });
    } finally { setIsSavingGender(false); }
  };

  // ── Edit Mobile Number ────────────────────────────────────
  const openEditMobile = () => { 
    setEditContactNumber(user?.contact_number || ''); 
    setMobileDialog(true); 
  };

  const handleMobileSave = async () => {
    setIsSavingMobile(true);
    try {
      const response = await userService.updateProfile({ 
        contact_number: editContactNumber.trim() || undefined
      });
      setUser(response.user); 
      setMobileDialog(false);
      toast({ title: 'Mobile Number Updated', description: 'Your mobile number has been updated successfully' });
    } catch (error: any) {
      toast({ title: 'Update Failed', description: error.message, variant: 'destructive' });
    } finally { setIsSavingMobile(false); }
  };

  // ── Edit Address ──────────────────────────────────────────
  const openEditAddress = () => { 
    setEditAddress(user?.address || ''); 
    setAddressDialog(true); 
  };

  const handleAddressSave = async () => {
    setIsSavingAddress(true);
    try {
      const response = await userService.updateProfile({ 
        address: editAddress.trim() || undefined
      });
      setUser(response.user); 
      setAddressDialog(false);
      toast({ title: 'Address Updated', description: 'Your address has been updated successfully' });
    } catch (error: any) {
      toast({ title: 'Update Failed', description: error.message, variant: 'destructive' });
    } finally { setIsSavingAddress(false); }
  };

  // ── Reset Password ────────────────────────────────────────
  const handleResetPassword = () => {
    // Navigate to account recovery with email pre-filled
    navigate('/account-recovery', { state: { email: user?.email } });
  };

  // ── Report Error ──────────────────────────────────────────
  const handleSendReport = async () => {
    if (!errorSubject.trim() || !errorMessage.trim()) { toast({ title: 'Validation Error', description: 'Please fill in all fields', variant: 'destructive' }); return; }
    setIsSendingReport(true);
    try {
      await userService.reportError({ subject: errorSubject.trim(), message: errorMessage.trim() });
      toast({ title: 'Report Sent', description: 'Thank you! We will look into this.' });
      setReportDialog(false); setErrorSubject(''); setErrorMessage('');
    } catch (error: any) {
      toast({ title: 'Failed to Send', description: error.message, variant: 'destructive' });
    } finally { setIsSendingReport(false); }
  };

  // ── Subscription Details ──────────────────────────────────
  const openSubscriptionDetails = async () => {
    setSubDetailsDialog(true);
    try {
      const subRes = await subscriptionsService.getActiveSubscription();
      setActiveSubscription(subRes.subscription);
      setSubscriptionKids(subRes.kids || []);
      setAllSubscriptions(subRes.subscriptions || []);
    } catch { setActiveSubscription(null); setSubscriptionKids([]); setAllSubscriptions([]); }
  };

  const openCancelFromDetails = async () => {
    setSubDetailsDialog(false);
    setCancelStep(1); setCancelReason(''); setCancelDialog(true);
    try {
      const kidsRes = await kidsService.getKids();
      // Filter only premium kids
      const premiumKids = (kidsRes.kids || []).filter(kid => kid.premium_status === 'Premium' || kid.premium_status === 'active');
      setKids(premiumKids);
      // Initialize with all premium kids selected
      setSelectedKidsToCancel(new Set(premiumKids.map(kid => kid.kid_id)));
    } catch { setKids([]); setSelectedKidsToCancel(new Set()); }
  };

  // ── Cancel Subscription ───────────────────────────────────
  const toggleKidSelection = (kidId: string) => {
    setSelectedKidsToCancel(prev => {
      const newSet = new Set(prev);
      if (newSet.has(kidId)) {
        newSet.delete(kidId);
      } else {
        newSet.add(kidId);
      }
      return newSet;
    });
  };

  const handleCancelConfirm = async () => {
    if (!activeSubscription) { toast({ title: 'No Active Subscription', description: 'You do not have an active subscription.', variant: 'destructive' }); setCancelDialog(false); return; }
    
    if (selectedKidsToCancel.size === 0) {
      toast({ title: 'No Profiles Selected', description: 'Please select at least one profile to cancel.', variant: 'destructive' });
      return;
    }

    setIsCancelling(true);
    try {
      await subscriptionsService.cancelSubscription(activeSubscription.subscription_id, { 
        reason: cancelReason,
        kid_ids: Array.from(selectedKidsToCancel)
      });
      toast({ title: 'Subscription Cancelled', description: `Premium access removed from ${selectedKidsToCancel.size} profile(s).` });
      setCancelDialog(false);
      setActiveSubscription(null);
      setSelectedKidsToCancel(new Set());
      fetchUserProfile();
    } catch (error: any) {
      toast({ title: 'Cancellation Failed', description: error.message, variant: 'destructive' });
    } finally { setIsCancelling(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{t('profile.parentProfile')}</h1>
              <p className="text-sm text-slate-500">Manage your account settings</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-8 py-8">
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
          </div>
        )}

        {!isLoading && user && (
          <div className="grid grid-cols-1 gap-6">
            {/* Account Info Card */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-6">{t('profile.accountInfo')}</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">{t('profile.parentName')}</p>
                    <p className="font-semibold text-slate-800">{`${user.fname} ${user.lname}`}</p>
                  </div>
                  <button onClick={openEditName} className="text-sm text-indigo-600 font-semibold hover:text-indigo-700">
                    {t('common.edit')}
                  </button>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer" onClick={openEditGender}>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-md">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">Gender</p>
                    <p className="font-semibold text-slate-800">{user.gender || 'Not set'}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>

                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer" onClick={openEditMobile}>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">Mobile Number</p>
                    <p className="font-semibold text-slate-800">{user.contact_number || 'Not set'}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>

                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer" onClick={openEditAddress}>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">Address</p>
                    <p className="font-semibold text-slate-800">{user.address || 'Not set'}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>

                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer" onClick={handleResetPassword}>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">{t('profile.emailAddress')}</p>
                    <p className="font-semibold text-slate-800">{user.email}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>

                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-md">
                    <Globe className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">{t('profile.languagePreference')}</p>
                    <p className="font-semibold text-slate-800">{getLanguageName(user.default_language)}</p>
                  </div>
                  <button
                    onClick={() => navigate('/language', { state: { fromProfile: true } })}
                    className="text-sm text-indigo-600 font-semibold hover:text-indigo-700"
                  >
                    {t('common.edit')}
                  </button>
                </div>
              </div>
            </div>

            {/* Account Settings Card */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-6">{t('profile.accountSettings')}</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer" onClick={openSubscriptionDetails}>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800">Subscription Details</p>
                    <p className="text-sm text-slate-500">View and manage your subscription</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>

                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer" onClick={() => setReportDialog(true)}>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md">
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800">{t('profile.reportErrors')}</p>
                    <p className="text-sm text-slate-500">Help us improve the app</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold hover:from-red-700 hover:to-red-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Logging out...
                </>
              ) : (
                <>
                  <LogOut className="w-5 h-5" />
                  {t('auth.logout')}
                </>
              )}
            </button>
          </div>
        )}
      </main>

      {/* ── Edit Name ─── */}
      <Dialog open={nameDialog} onOpenChange={setNameDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Name</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-sm font-medium text-slate-800 mb-1 block">First Name</label>
              <Input value={editFname} onChange={e => setEditFname(e.target.value)} placeholder="First name" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-800 mb-1 block">Last Name</label>
              <Input value={editLname} onChange={e => setEditLname(e.target.value)} placeholder="Last name" />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <button onClick={() => setNameDialog(false)} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
              Cancel
            </button>
            <button onClick={handleNameSave} disabled={isSavingName} className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md disabled:opacity-50 flex items-center gap-2">
              {isSavingName && <Loader2 className="w-4 h-4 animate-spin" />}Save
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Gender ─── */}
      <Dialog open={genderDialog} onOpenChange={setGenderDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Gender</DialogTitle></DialogHeader>
          <div className="py-2">
            <label className="text-sm font-medium text-slate-800 mb-2 block">Gender</label>
            <select 
              value={editGender} 
              onChange={e => setEditGender(e.target.value)} 
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="">Select gender...</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
          <DialogFooter className="gap-2">
            <button onClick={() => setGenderDialog(false)} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
              Cancel
            </button>
            <button onClick={handleGenderSave} disabled={isSavingGender} className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md disabled:opacity-50 flex items-center gap-2">
              {isSavingGender && <Loader2 className="w-4 h-4 animate-spin" />}Save
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Mobile Number ─── */}
      <Dialog open={mobileDialog} onOpenChange={setMobileDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Mobile Number</DialogTitle></DialogHeader>
          <div className="py-2">
            <label className="text-sm font-medium text-slate-800 mb-2 block">Mobile Number</label>
            <Input 
              value={editContactNumber} 
              onChange={e => setEditContactNumber(e.target.value)} 
              placeholder="Enter mobile number" 
              type="tel"
            />
          </div>
          <DialogFooter className="gap-2">
            <button onClick={() => setMobileDialog(false)} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
              Cancel
            </button>
            <button onClick={handleMobileSave} disabled={isSavingMobile} className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md disabled:opacity-50 flex items-center gap-2">
              {isSavingMobile && <Loader2 className="w-4 h-4 animate-spin" />}Save
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Address ─── */}
      <Dialog open={addressDialog} onOpenChange={setAddressDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Address</DialogTitle></DialogHeader>
          <div className="py-2">
            <label className="text-sm font-medium text-slate-800 mb-2 block">Address</label>
            <Textarea 
              value={editAddress} 
              onChange={e => setEditAddress(e.target.value)} 
              placeholder="Enter your address" 
              rows={4}
            />
          </div>
          <DialogFooter className="gap-2">
            <button onClick={() => setAddressDialog(false)} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
              Cancel
            </button>
            <button onClick={handleAddressSave} disabled={isSavingAddress} className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md disabled:opacity-50 flex items-center gap-2">
              {isSavingAddress && <Loader2 className="w-4 h-4 animate-spin" />}Save
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Report Error ─── */}
      <Dialog open={reportDialog} onOpenChange={setReportDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Report an Error</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div><label className="text-sm font-medium text-slate-800 mb-1 block">Subject</label><Input value={errorSubject} onChange={e => setErrorSubject(e.target.value)} placeholder="Brief description of the issue" /></div>
            <div><label className="text-sm font-medium text-slate-800 mb-1 block">Description</label>
              <Textarea value={errorMessage} onChange={e => setErrorMessage(e.target.value)} placeholder="Describe the error in detail — what happened, what you expected, steps to reproduce..." rows={5} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <button onClick={() => { setReportDialog(false); setErrorSubject(''); setErrorMessage(''); }} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
              Cancel
            </button>
            <button onClick={handleSendReport} disabled={isSendingReport} className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md disabled:opacity-50 flex items-center gap-2">
              {isSendingReport && <Loader2 className="w-4 h-4 animate-spin" />}Send Report
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Subscription Details ─── */}
      <Dialog open={subDetailsDialog} onOpenChange={setSubDetailsDialog}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-[400px] max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Subscription Details</DialogTitle></DialogHeader>
          <div className="py-2 space-y-4">
            {!activeSubscription ? (
              <div className="text-center py-6">
                <CreditCard className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-800 mb-1">No Active Subscription</p>
                <p className="text-xs text-slate-500 mb-4">You are currently on the free plan.</p>
                <button onClick={() => { setSubDetailsDialog(false); navigate('/premium'); }} className="px-4 py-2 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md">
                  Upgrade to Premium
                </button>
              </div>
            ) : (
              <>
                {/* Show all subscriptions with their kids */}
                {allSubscriptions.length > 0 ? (
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-800">Premium Kid Profiles</h3>
                    {allSubscriptions.map((subscription, subIndex) => (
                      <div key={subscription.subscription_id}>
                        {subscription.kids && subscription.kids.length > 0 && (
                          <div className="space-y-3">
                            {subscription.kids.map((kid, kidIndex) => (
                              <div key={kid.kid_id} className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-3">
                                {/* Kid Name Header */}
                                <div className="flex items-center gap-2 pb-2 border-b border-indigo-100">
                                  <User className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                                  <p className="text-sm font-bold text-slate-800">
                                    {kid.fname} {kid.lname}
                                  </p>
                                  {(kid.premium_status === 'Premium' || kid.premium_status === 'active') && (
                                    <span className="ml-auto text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full font-medium">
                                      Premium
                                    </span>
                                  )}
                                </div>

                                {/* Subscription Details for this Kid */}
                                <div className="space-y-2">
                                  <div className="flex items-start gap-3">
                                    <CalendarDays className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <p className="text-xs text-slate-500">Subscribed Date</p>
                                      <p className="text-sm font-semibold text-slate-800">
                                        {subscription.subscribed_date
                                          ? new Date(subscription.subscribed_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                                          : '—'}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-start gap-3">
                                    <RefreshCw className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <p className="text-xs text-slate-500">Next Renewal Date</p>
                                      <p className="text-sm font-semibold text-slate-800">
                                        {subscription.renewal_date
                                          ? new Date(subscription.renewal_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                                          : '—'}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-start gap-3">
                                    <CreditCard className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <p className="text-xs text-slate-500">Plan</p>
                                      <p className="text-sm font-semibold text-slate-800">
                                        {subscription.billing_period} · LKR {Number(subscription.total_amount).toLocaleString()}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : subscriptionKids.length > 0 ? (
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">Kid Profiles</h3>
                    {subscriptionKids.map((kid, index) => (
                      <div key={kid.kid_id} className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-3">
                        {/* Kid Name Header */}
                        <div className="flex items-center gap-2 pb-2 border-b border-indigo-100">
                          <User className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                          <p className="text-sm font-bold text-slate-800">
                            {kid.fname} {kid.lname}
                          </p>
                          {(kid.premium_status === 'Premium' || kid.premium_status === 'active') && (
                            <span className="ml-auto text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full font-medium">
                              Premium
                            </span>
                          )}
                        </div>

                        {/* Subscription Details for this Kid */}
                        <div className="space-y-2">
                          <div className="flex items-start gap-3">
                            <CalendarDays className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <p className="text-xs text-slate-500">Subscribed Date</p>
                              <p className="text-sm font-semibold text-slate-800">
                                {activeSubscription.subscribed_date
                                  ? new Date(activeSubscription.subscribed_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                                  : '—'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <RefreshCw className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <p className="text-xs text-slate-500">Next Renewal Date</p>
                              <p className="text-sm font-semibold text-slate-800">
                                {activeSubscription.renewal_date
                                  ? new Date(activeSubscription.renewal_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                                  : '—'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <CreditCard className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <p className="text-xs text-slate-500">Plan</p>
                              <p className="text-sm font-semibold text-slate-800">
                                {activeSubscription.billing_period} · LKR {Number(activeSubscription.total_amount).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <CalendarDays className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-slate-500">Subscribed Date</p>
                        <p className="text-sm font-semibold text-slate-800">
                          {activeSubscription.subscribed_date
                            ? new Date(activeSubscription.subscribed_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                            : '—'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <RefreshCw className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-slate-500">Next Renewal Date</p>
                        <p className="text-sm font-semibold text-slate-800">
                          {activeSubscription.renewal_date
                            ? new Date(activeSubscription.renewal_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                            : '—'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-slate-500">Plan</p>
                        <p className="text-sm font-semibold text-slate-800">
                          {activeSubscription.billing_period} · LKR {Number(activeSubscription.total_amount).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  <button
                    onClick={openCancelFromDetails}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border-2 border-red-300 text-red-600 hover:bg-red-50 transition-colors font-semibold"
                  >
                    <XCircle className="w-5 h-5 flex-shrink-0" />
                    <span className="text-sm">Cancel Subscription</span>
                  </button>
                </div>
              </>
            )}
          </div>
          {activeSubscription && (
            <DialogFooter>
              <button onClick={() => setSubDetailsDialog(false)} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
                Close
              </button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Cancel Subscription ─── */}
      <Dialog open={cancelDialog} onOpenChange={v => { if (!isCancelling) setCancelDialog(v); }}>
        <DialogContent>
          {cancelStep === 1 && (
            <>
              <DialogHeader><DialogTitle>Cancel Subscription</DialogTitle></DialogHeader>
              <div className="py-2">
                <p className="text-sm text-slate-600 mb-4">Why are you cancelling your subscription?</p>
                <select value={cancelReason} onChange={e => setCancelReason(e.target.value)} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                  <option value="">Select a reason...</option>
                  {CANCEL_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <DialogFooter className="gap-2">
                <button onClick={() => setCancelDialog(false)} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
                  Cancel
                </button>
                <button onClick={() => { if (!cancelReason) { toast({ title: 'Please select a reason', variant: 'destructive' }); return; } setCancelStep(2); }} className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md">
                  Next
                </button>
              </DialogFooter>
            </>
          )}

          {cancelStep === 2 && (
            <>
              <DialogHeader><DialogTitle>Select Profiles to Cancel</DialogTitle></DialogHeader>
              <div className="py-2">
                <p className="text-sm text-slate-600 mb-3">Select which premium kid profiles you want to cancel. Unselected profiles will remain premium.</p>
                {kids.length === 0 ? <p className="text-sm text-slate-500 text-center py-4">No premium kid profiles found</p> : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {kids.map(kid => (
                      <button
                        key={kid.kid_id}
                        type="button"
                        onClick={() => toggleKidSelection(kid.kid_id)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all hover:bg-slate-50"
                        style={{
                          borderColor: selectedKidsToCancel.has(kid.kid_id) ? 'rgb(239 68 68 / 0.4)' : 'rgb(226 232 240)',
                          backgroundColor: selectedKidsToCancel.has(kid.kid_id) ? 'rgb(239 68 68 / 0.1)' : 'white'
                        }}
                      >
                        <Checkbox
                          checked={selectedKidsToCancel.has(kid.kid_id)}
                          onCheckedChange={() => toggleKidSelection(kid.kid_id)}
                          className="flex-shrink-0"
                        />
                        <div className="flex-1 text-left">
                          <p className="text-sm font-medium text-slate-800">{kid.fname} {kid.lname}</p>
                          <p className="text-xs text-slate-500">Grade {kid.grade} · Age {kid.age}</p>
                        </div>
                        {kid.premium_status === 'Premium' || kid.premium_status === 'active' ? (
                          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                            Premium
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                )}
                <p className="text-xs text-slate-500 mt-3">
                  {selectedKidsToCancel.size} profile(s) selected for cancellation
                </p>
              </div>
              <DialogFooter className="gap-2">
                <button onClick={() => setCancelStep(1)} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
                  Back
                </button>
                <button 
                  onClick={() => setCancelStep(3)}
                  disabled={selectedKidsToCancel.size === 0}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md disabled:opacity-50"
                >
                  Next
                </button>
              </DialogFooter>
            </>
          )}

          {cancelStep === 3 && (
            <>
              <DialogHeader><DialogTitle>Are you sure?</DialogTitle></DialogHeader>
              <div className="py-2 space-y-3">
                <p className="text-sm text-slate-600">This will <span className="font-semibold text-red-600">remove premium access</span> from {selectedKidsToCancel.size} selected profile{selectedKidsToCancel.size > 1 ? 's' : ''}.</p>
                <div className="bg-slate-50 rounded-xl p-3 space-y-1 text-sm">
                  <p><span className="text-slate-500">Reason:</span> <span className="font-medium text-slate-800">{cancelReason}</span></p>
                  <p><span className="text-slate-500">Profiles to cancel:</span> <span className="font-medium text-slate-800">{kids.filter(k => selectedKidsToCancel.has(k.kid_id)).map(k => k.fname).join(', ')}</span></p>
                </div>
                <p className="text-xs text-slate-500">This action cannot be undone. Other premium profiles will remain active.</p>
              </div>
              <DialogFooter className="gap-2">
                <button onClick={() => setCancelStep(2)} className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700">
                  Back
                </button>
                <button onClick={handleCancelConfirm} disabled={isCancelling} className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition-all shadow-md disabled:opacity-50 flex items-center gap-2">
                  {isCancelling && <Loader2 className="w-4 h-4 animate-spin" />}Confirm Cancellation
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ParentProfile;
