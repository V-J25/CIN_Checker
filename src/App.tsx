import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { BatchValidationResponse } from './types/identifier';
import { analyzeLiveInput } from './utils/validationHelpers';
import { validateIdentifiersBatch } from './services/validationService';
import { useLocalHistory } from './hooks/useLocalHistory';
import { useToast } from './hooks/useToast';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/checker/HeroSection';
import { CheckerPanel, SAMPLE_IDENTIFIERS } from './components/checker/CheckerPanel';
import { ResultsSection } from './components/results/ResultsSection';
import { HowItWorksSection } from './components/sections/HowItWorksSection';
import { CinGuideSection } from './components/sections/CinGuideSection';
import { FaqSection } from './components/sections/FaqSection';
import { ToastContainer } from './components/ui/ToastContainer';

export function App() {
  const [rawInput, setRawInput] = useState('');
  const [response, setResponse] = useState<BatchValidationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { toasts, showToast, dismissToast } = useToast();
  const { history, addEntry, clearHistory } = useLocalHistory();

  const liveStats = useMemo(() => analyzeLiveInput(rawInput), [rawInput]);

  const runValidation = async (inputText: string) => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      showToast('Please paste at least one CIN or LLPIN first.', 'info');
      return;
    }

    setIsLoading(true);
    try {
      const result = await validateIdentifiersBatch(inputText);
      setResponse(result);

      const firstLine = trimmed.split(/\r?\n/).find((l) => l.trim().length > 0)?.trim() ?? '';
      addEntry({
        rawInput: inputText,
        total: result.summary.total,
        valid: result.summary.valid,
        invalid: result.summary.invalid,
        preview:
          result.summary.total > 1
            ? `${firstLine} +${result.summary.total - 1}`
            : firstLine,
      });

      if (result.meta.limitExceeded) {
        showToast(
          `Validated first ${result.meta.maxIdentifiers} identifiers (${result.meta.truncatedCount} skipped).`,
          'info'
        );
      } else {
        showToast(
          `Validated ${result.summary.total} identifier${result.summary.total === 1 ? '' : 's'}.`,
          'success'
        );
      }

      // Smoothly bring results into view on mobile/laptop
      window.requestAnimationFrame(() => {
        const el = document.getElementById('results');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'RATE_LIMITED') {
        showToast('Rate limit reached. Please wait a moment and try again.', 'error');
      } else {
        showToast('Could not complete validation. Please try again.', 'error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSample = () => {
    setRawInput(SAMPLE_IDENTIFIERS);
    showToast('Loaded sample CINs & LLPINs (valid, normalized, and invalid).', 'info');
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        showToast('Clipboard is empty.', 'info');
        return;
      }
      setRawInput(text);
      showToast('Pasted identifiers from clipboard.', 'success');
    } catch {
      showToast('Clipboard permission denied. Use Ctrl+V inside the box.', 'error');
    }
  };

  const handleClear = () => {
    setRawInput('');
    setResponse(null);
  };

  const handleLoadHistory = (savedInput: string) => {
    setRawInput(savedInput);
    void runValidation(savedInput);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
        <Navbar />

        <main className="flex-1">
          <HeroSection />

          <CheckerPanel
            value={rawInput}
            onChange={setRawInput}
            onValidate={() => void runValidation(rawInput)}
            onLoadSample={handleLoadSample}
            onPasteClipboard={() => void handlePasteClipboard()}
            onClear={handleClear}
            stats={liveStats}
            isLoading={isLoading}
            history={history}
            onLoadHistory={handleLoadHistory}
            onClearHistory={() => {
              clearHistory();
              showToast('Cleared recent history.', 'info');
            }}
          />

          {response && (
            <ResultsSection
              response={response}
              onNotify={(msg, variant) => showToast(msg, variant)}
            />
          )}

          <HowItWorksSection />
          <CinGuideSection />
          <FaqSection />
        </main>

        <Footer />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}

export default App;
