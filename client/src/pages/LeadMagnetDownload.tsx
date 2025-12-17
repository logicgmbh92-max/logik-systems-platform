/**
 * Lead Magnet Download Page
 * 
 * Captures lead information and provides downloadable resources.
 */

import { useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, FileText, CheckCircle, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function LeadMagnetDownload() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  // Using sonner toast

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    companyName: '',
    companySize: '' as '' | '1-50' | '51-200' | '201-1000' | '1000+',
    industry: '',
    phoneNumber: '',
  });

  const [downloaded, setDownloaded] = useState(false);

  // Fetch lead magnet
  const { data: magnet, isLoading } = trpc.leadMagnet.getBySlug.useQuery({ slug: slug || '' });

  // Download mutation
  const downloadMutation = trpc.leadMagnet.download.useMutation({
    onSuccess: (data) => {
      setDownloaded(true);
      toast.success('Your download is ready. Check your email for the link.');

      // Open download in new tab
      if (data.downloadUrl) {
        window.open(data.downloadUrl, '_blank');
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!magnet) return;

    // Validate required fields
    if (!formData.email) {
      toast.error('Please enter your email address.');
      return;
    }

    if (magnet.requiresCompanyInfo && !formData.companyName) {
      toast.error('Please enter your company name.');
      return;
    }

    // Get UTM parameters from URL
    const urlParams = new URLSearchParams(window.location.search);
    const utmSource = urlParams.get('utm_source') || undefined;
    const utmMedium = urlParams.get('utm_medium') || undefined;
    const utmCampaign = urlParams.get('utm_campaign') || undefined;

    downloadMutation.mutate({
      leadMagnetId: magnet.id,
      ...formData,
      companySize: formData.companySize || undefined,
      utmSource,
      utmMedium,
      utmCampaign,
      referrer: document.referrer || undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!magnet) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Resource Not Found</CardTitle>
            <CardDescription>
              The requested resource could not be found.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/blog')} className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (downloaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle>Download Ready!</CardTitle>
            <CardDescription>
              Your {magnet.type} has been sent to your email. Check your inbox!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                <strong>What's next?</strong>
              </p>
              <ul className="text-sm space-y-2 text-muted-foreground">
                <li>• Check your email for the download link</li>
                <li>• Explore our compliance platform</li>
                <li>• Schedule a demo with our team</li>
              </ul>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => navigate('/blog')} variant="outline" className="flex-1">
                Back to Blog
              </Button>
              <Button onClick={() => navigate('/pricing')} className="flex-1">
                View Pricing
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Lead Magnet Info */}
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate('/blog')}
              className="mb-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>

            {magnet.coverImage && (
              <img
                src={magnet.coverImage}
                alt={magnet.title}
                className="w-full h-64 object-cover rounded-lg mb-6"
              />
            )}

            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary uppercase">
                {magnet.type}
              </span>
            </div>

            <h1 className="text-4xl font-bold mb-4">{magnet.title}</h1>
            
            {magnet.description && (
              <p className="text-lg text-muted-foreground mb-6">
                {magnet.description}
              </p>
            )}

            <div className="bg-muted p-6 rounded-lg">
              <h3 className="font-semibold mb-2">What you'll get:</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Comprehensive EU AI Act guidance</li>
                <li>• Actionable compliance steps</li>
                <li>• Real-world examples and templates</li>
                <li>• Expert insights and best practices</li>
              </ul>
            </div>
          </div>

          {/* Download Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Download Your Free {magnet.type}</CardTitle>
                <CardDescription>
                  Enter your details to get instant access
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="companyName">
                      Company Name {magnet.requiresCompanyInfo && '*'}
                    </Label>
                    <Input
                      id="companyName"
                      type="text"
                      placeholder="ACME Corp"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      required={magnet.requiresCompanyInfo}
                    />
                  </div>

                  {magnet.requiresCompanyInfo && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="companySize">Company Size</Label>
                        <Select
                          value={formData.companySize}
                          onValueChange={(value: any) => setFormData({ ...formData, companySize: value })}
                        >
                          <SelectTrigger id="companySize">
                            <SelectValue placeholder="Select size" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1-50">1-50 employees</SelectItem>
                            <SelectItem value="51-200">51-200 employees</SelectItem>
                            <SelectItem value="201-1000">201-1000 employees</SelectItem>
                            <SelectItem value="1000+">1000+ employees</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="industry">Industry</Label>
                        <Input
                          id="industry"
                          type="text"
                          placeholder="e.g., Healthcare, Finance"
                          value={formData.industry}
                          onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phoneNumber">Phone Number</Label>
                        <Input
                          id="phoneNumber"
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          value={formData.phoneNumber}
                          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={downloadMutation.isPending}
                  >
                    {downloadMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <Download className="mr-2 h-4 w-4" />
                        Download Now
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    By downloading, you agree to receive occasional emails about EU AI Act compliance.
                    You can unsubscribe anytime.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
