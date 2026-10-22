import React from 'react';
import { loginAction } from '@/app/actions/auth-actions';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, Mail, HardHat, ShieldCheck, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const branding = await BrandingRepository.getSettings();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Banner */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white shadow-lg">
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt={branding.appName} className="h-8 w-8 object-contain" />
            ) : (
              <HardHat className="h-7 w-7 text-white" />
            )}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">{branding.appName}</h1>
          <p className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
            Construction Accounting & Financial Lifecycle System
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-slate-800 bg-slate-950 text-slate-100 shadow-xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-xl text-center font-bold text-white">Sign In to Workspace</CardTitle>
            <CardDescription className="text-center text-xs text-slate-400">
              Enter your corporate credentials to access project finances
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={loginAction} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Work Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <Input
                    name="email"
                    type="email"
                    defaultValue="admin@bricky.construction"
                    placeholder="name@company.com"
                    required
                    className="pl-9 bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-teal-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">Password</label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <Input
                    name="password"
                    type="password"
                    defaultValue="admin123456"
                    placeholder="••••••••••••"
                    required
                    className="pl-9 bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-teal-500"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white font-medium py-2">
                <span>Sign In Securely</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            {/* Quick Demo Credentials Assistant */}
            <div className="mt-6 rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-2 text-xs text-slate-400">
              <div className="flex items-center space-x-1.5 font-semibold text-slate-300">
                <ShieldCheck className="h-4 w-4 text-teal-400" />
                <span>Development Quick Access</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded bg-slate-950/70 border border-slate-800">
                  <p className="font-semibold text-teal-400">Super Administrator</p>
                  <p className="text-slate-300 font-mono">admin@bricky.construction</p>
                  <p className="text-slate-500 font-mono">admin123456</p>
                </div>
                <div className="p-2 rounded bg-slate-950/70 border border-slate-800">
                  <p className="font-semibold text-teal-400">Chief Accountant</p>
                  <p className="text-slate-300 font-mono">accountant@bricky.construction</p>
                  <p className="text-slate-500 font-mono">accountant123456</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
