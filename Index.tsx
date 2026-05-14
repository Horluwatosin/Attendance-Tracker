import { useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { Briefcase, Download, FileText, Link2, LogIn, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAttendance } from "@/hooks/useAttendance";
import { CheckInCard } from "@/components/CheckInCard";
import { AttendanceCalendar } from "@/components/AttendanceCalendar";
import { StatsPanel } from "@/components/StatsPanel";
import { StatusSummary } from "@/components/StatusSummary";
import { HistoryList } from "@/components/HistoryList";
import { exportCSV, exportPDF } from "@/lib/export";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Index = () => {
  const { entries, upsert, remove, get, loaded, canEdit, currentUserId } =
    useAttendance();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const dateKey = format(selectedDate, "yyyy-MM-dd");

  const [isPublicView, setIsPublicView] = useState(false);

  useEffect(() => {
    const forcedPublic =
      new URLSearchParams(window.location.search).get("public") === "1";
    setIsPublicView(forcedPublic || !canEdit);
  }, [canEdit]);

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-screen text-muted-foreground">
        Loading attendance dashboard...
      </div>
    );
  }


  const handleExportCSV = () => {
    if (isPublicView) {
      toast.error("Export is only available to the owner");
      return;
    }
    if (Object.keys(entries).length === 0) {
      toast.error("No entries to export yet");
      return;
    }
    exportCSV(entries);
    toast.success("CSV exported");
  };

  const handleExportPDF = () => {
    if (isPublicView) {
      toast.error("Export is only available to the owner");
      return;
    }
    if (Object.keys(entries).length === 0) {
      toast.error("No entries to export yet");
      return;
    }
    exportPDF(entries);
    toast.success("PDF exported");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
  };

  const copyPublicLink = async () => {
    try {
      const url = `${window.location.origin}?public=1&user=${currentUserId}`;
      await navigator.clipboard.writeText(url);
      toast.success("Public link copied!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleSave = async (entry: Parameters<typeof upsert>[0]) => {
    if (isPublicView) return; // 🔒 block public users
    await upsert(entry);
  };

  const handleDelete = async (date: string) => {
    if (isPublicView) return; // 🔒 block public users
    try {
      await remove(date);
      toast.success("Entry deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-soft">
      <header className="border-b border-border/60 bg-background/70 backdrop-blur sticky top-0 z-10">
        <div className="container max-w-6xl py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center shadow-glow">
              <Briefcase className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-xl leading-none">
                Emmanuel's Attendance Tracker
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Daily Attendance Dashboard
              </p>
            </div>
          </div>
          {!isPublicView && (
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={copyPublicLink}>
                <Link2 className="w-4 h-4 mr-1.5" />
                Public link
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportCSV}>
                <Download className="w-4 h-4 mr-1.5" />
                CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportPDF}>
                <FileText className="w-4 h-4 mr-1.5" />
                PDF
              </Button>
              {currentUserId ? (
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="w-4 h-4 mr-1.5" />
                  Sign out
                </Button>
              ) : (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/auth">
                    <LogIn className="w-4 h-4 mr-1.5" />
                    Owner sign in
                  </Link>
                </Button>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="container max-w-6xl py-6 sm:py-10 space-y-6 sm:space-y-8">
        <section>
          <StatsPanel entries={entries} />
        </section>

        <section>
          <StatusSummary entries={entries} />
        </section>

        <div className="grid lg:grid-cols-5 gap-6">
          <section
            className={`lg:col-span-3 ${isPublicView ? "opacity-70 pointer-events-none" : ""}`}
          >
            <CheckInCard
              date={dateKey}
              existing={get(dateKey)}
              onSave={handleSave}
              readOnly={isPublicView}
              userId={currentUserId}
            />
          </section>
          <section className="lg:col-span-2">
            <AttendanceCalendar
              entries={entries}
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </section>
        </div>

        <section>
          <HistoryList
            entries={entries}
            onSelect={(d) => setSelectedDate(parseISO(d))}
            onDelete={handleDelete}
            readOnly={isPublicView}
          />
        </section>

        <footer className="text-center text-xs text-muted-foreground py-6">
          {isPublicView
            ? "🔒 Public read-only view"
            : "You can manage your attendance records."}
        </footer>
      </main>
    </div>
  );
};

export default Index;

