import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Download, Play, Pause, Clock, Calendar, FileAudio, Package, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import type { VoiceMessage } from "@shared/schema";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioElements, setAudioElements] = useState<{ [key: string]: HTMLAudioElement }>({});
  const { toast } = useToast();
  
  // Admin password - you can change this to whatever you want
  const ADMIN_PASSWORD = "wedding2024";

  // Check if already authenticated on page load
  useEffect(() => {
    const savedAuth = localStorage.getItem('admin-authenticated');
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      localStorage.setItem('admin-authenticated', 'true');
      toast({
        title: "Access granted",
        description: "Welcome to the admin dashboard!",
      });
    } else {
      toast({
        title: "Access denied",
        description: "Incorrect password. Please try again.",
        variant: "destructive",
      });
      setPassword("");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('admin-authenticated');
    setPassword("");
    toast({
      title: "Logged out",
      description: "You have been logged out of the admin panel.",
    });
  };

  const { data: messages, isLoading, error } = useQuery<VoiceMessage[]>({
    queryKey: ['/api/voice-messages'],
    enabled: isAuthenticated, // Only fetch when authenticated
  });

  const handlePlayPause = (message: VoiceMessage) => {
    const audio = audioElements[message.id] || new Audio(`/uploads/${message.filename}`);
    
    if (!audioElements[message.id]) {
      setAudioElements(prev => ({ ...prev, [message.id]: audio }));
      
      audio.onended = () => setPlayingId(null);
      audio.onerror = () => {
        console.error('Audio playback error');
        setPlayingId(null);
      };
    }

    if (playingId === message.id) {
      audio.pause();
      setPlayingId(null);
    } else {
      // Pause any currently playing audio
      Object.values(audioElements).forEach(a => a.pause());
      setPlayingId(message.id);
      audio.play().catch(console.error);
    }
  };

  const handleDownload = (messageId: string) => {
    window.open(`/api/voice-messages/${messageId}/download`, '_blank');
  };

  const handleDownloadAll = () => {
    window.open('/api/voice-messages/download-all', '_blank');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Back to home link */}
          <div className="mb-6">
            <Link href="/">
              <Button variant="ghost" className="text-gray-600 hover:text-gray-800">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Wedding Messages
              </Button>
            </Link>
          </div>

          <Card className="shadow-lg">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-12 h-12 bg-wedding-primary rounded-full flex items-center justify-center mb-4">
                <Lock className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl font-serif">Admin Access</CardTitle>
              <p className="text-gray-600 text-sm">Enter the password to view voice messages</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="password" className="text-sm font-medium">
                    Password
                  </Label>
                  <div className="relative mt-1">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full wedding-primary hover:wedding-secondary"
                  disabled={!password.trim()}
                >
                  Access Admin Dashboard
                </Button>
              </form>
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-800">
                  <strong>Default password:</strong> wedding2024
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-wedding-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading voice messages...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <p className="text-red-600">Error loading voice messages. Please refresh the page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <Link href="/">
              <Button variant="ghost" className="text-gray-600 hover:text-gray-800">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
            >
              <Lock className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
          <div className="text-center">
            <h1 className="text-4xl font-serif font-bold text-gray-800 mb-2">
              Wedding Voice Messages
            </h1>
            <p className="text-gray-600">
              Heartfelt messages from your wedding guests
            </p>
          </div>
        </div>

        {/* Stats and Download All */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <FileAudio className="h-5 w-5 text-wedding-primary" />
                  <span className="font-semibold">{messages?.length || 0} Messages</span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-wedding-primary" />
                  <span className="text-sm text-gray-600">
                    Total: {formatFileSize(messages?.reduce((sum, msg) => sum + msg.fileSize, 0) || 0)}
                  </span>
                </div>
              </div>
              
              {messages && messages.length > 0 && (
                <Button 
                  onClick={handleDownloadAll}
                  className="wedding-primary hover:wedding-secondary"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download All as ZIP
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Messages List */}
        {!messages || messages.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileAudio className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No voice messages yet</h3>
              <p className="text-gray-500">
                Voice messages from your guests will appear here once they start recording.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {messages.map((message, index) => (
              <Card key={message.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <span>Message #{messages.length - index}</span>
                        {message.guestName && (
                          <Badge variant="secondary" className="text-xs">
                            {message.guestName}
                          </Badge>
                        )}
                      </CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {message.uploadedAt ? formatDistanceToNow(new Date(message.uploadedAt), { addSuffix: true }) : 'Unknown date'}
                        </div>
                        {message.duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {message.duration}
                          </div>
                        )}
                        <Badge variant="outline">
                          {formatFileSize(message.fileSize)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePlayPause(message)}
                        className="flex items-center gap-2"
                      >
                        {playingId === message.id ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                        {playingId === message.id ? 'Pause' : 'Play'}
                      </Button>
                      
                      <div className="text-sm text-gray-600">
                        {message.originalName || message.filename}
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(message.id)}
                      className="flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}