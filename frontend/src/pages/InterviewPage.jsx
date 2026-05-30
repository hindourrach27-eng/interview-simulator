import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { analyzeAnswer, completeInterview, submitAnswer } from "../api/interviews";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";

const TIMER_SECONDS = 120; // 2 minutes par question

function useTimer(active, onExpire) {
  const [seconds, setSeconds] = useState(TIMER_SECONDS);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    setSeconds(TIMER_SECONDS);
    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          onExpire();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [active]);

  const stop = () => clearInterval(intervalRef.current);
  const reset = () => {
    clearInterval(intervalRef.current);
    setSeconds(TIMER_SECONDS);
  };

  return { seconds, stop, reset };
}

function TimerRing({ seconds, total = TIMER_SECONDS }) {
  const pct = seconds / total;
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - pct);
  const color =
    pct > 0.5 ? "#22c55e" : pct > 0.25 ? "#eab308" : "#ef4444";
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="relative flex items-center justify-center w-16 h-16">
      <svg width="64" height="64" className="-rotate-90">
        <circle cx="32" cy="32" r={radius} fill="none" stroke="#1e293b" strokeWidth="5" />
        <circle
          cx="32" cy="32" r={radius} fill="none"
          stroke={color} strokeWidth="5"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s" }}
        />
      </svg>
      <span className="absolute text-xs font-bold text-white">
        {mm}:{ss}
      </span>
    </div>
  );
}

function InterviewPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const { token } = useAuth();
  const navigate = useNavigate();

  const questions = state?.questions || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState([]);
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [currentAttemptId, setCurrentAttemptId] = useState(null);
  const [timerActive, setTimerActive] = useState(true);
  const [timerExpired, setTimerExpired] = useState(false);
  const [isPlayingRecommendation, setIsPlayingRecommendation] = useState(false);

  // Hook pour la reconnaissance vocale
  const { isListening, transcript, error: speechError, startListening, stopListening, clearTranscript, supported: speechSupported } = useSpeechRecognition();
  
  console.log("🎤 [InterviewPage] Hook useSpeechRecognition retourne:", { 
    isListening, 
    transcript, 
    speechError,
    startListening: typeof startListening,
    stopListening: typeof stopListening,
    clearTranscript: typeof clearTranscript,
    speechSupported 
  });

  const currentQuestion = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const isFinished = submitted.length === questions.length;

  // Synchroniser le transcript avec la textarea quand le micro est actif
  useEffect(() => {
    console.log("🎤 [InterviewPage] useEffect transcript:", { isListening, transcript, answer });
    if (isListening && transcript) {
      console.log("📝 [InterviewPage] Mise à jour du state 'answer' avec transcript:", transcript);
      setAnswer(transcript);
    }
  }, [transcript, isListening]);

  // Lire la question automatiquement quand elle change
  useEffect(() => {
    if (!currentQuestion) return;
    
    console.log("📢 [InterviewPage] Lecture automatique de la question:", currentQuestion.text);
    
    // Petite pause pour éviter les chevauchements
    setTimeout(() => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentQuestion.text);
      utterance.lang = "fr-FR";
      utterance.rate = 0.9; // Légèrement plus lent
      window.speechSynthesis.speak(utterance);
    }, 300);
  }, [currentQuestion]);

  const handleTimerExpire = () => {
    setTimerExpired(true);
    setTimerActive(false);
    // Soumettre automatiquement avec la réponse actuelle ou vide
    handleSubmitAnswer(true);
  };

  const { seconds, stop, reset } = useTimer(
    timerActive && !currentAttemptId && !isFinished,
    handleTimerExpire
  );

  const handleSubmitAnswer = async (auto = false) => {
    const text = auto ? (answer.trim() || "Temps écoulé — pas de réponse.") : answer.trim();
    if (!auto && !text) return;

    if (isListening) stopListening();
    clearTranscript();
    stop();
    setTimerActive(false);
    setSubmitting(true);
    setError("");
    setCurrentAnalysis(null);

    try {
      const attempt = await submitAnswer(token, id, {
        question_id: currentQuestion.id,
        answer_text: text,
      });
      setCurrentAttemptId(attempt.attempt_id);
      setSubmitted((prev) => [
        ...prev,
        {
          question: currentQuestion.text,
          answer: text,
          attempt_id: attempt.attempt_id,
        },
      ]);
      
      // AUTO-ANALYZE: Show analysis directly
      if (attempt.analysis) {
        setCurrentAnalysis(attempt.analysis);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnalyze = async () => {
    if (!currentAttemptId) return;
    setAnalyzing(true);
    setError("");
    try {
      const analysis = await analyzeAnswer(token, currentAttemptId);
      setCurrentAnalysis(analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleNext = () => {
    if (isListening) stopListening();
    clearTranscript();
    setAnswer("");
    setCurrentAnalysis(null);
    setCurrentAttemptId(null);
    setTimerExpired(false);
    setTimerActive(true);
    reset();
    setCurrentIndex((i) => i + 1);
  };

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      await completeInterview(token, id);
      navigate(`/interview/${id}/report`, { state: { from: "interview" } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const scoreColor = (score) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  const lireRecommendation = () => {
    if (isPlayingRecommendation) {
      // Arrêter la lecture
      window.speechSynthesis.cancel();
      setIsPlayingRecommendation(false);
    } else {
      // Lancer la lecture
      window.speechSynthesis.cancel(); // Arrêter si déjà en lecture
      const utterance = new SpeechSynthesisUtterance(currentAnalysis?.recommended_answer || "");
      utterance.lang = "fr-FR";
      utterance.onend = () => {
        setIsPlayingRecommendation(false);
      };
      window.speechSynthesis.speak(utterance);
      setIsPlayingRecommendation(true);
    }
  };

  // Relancer la lecture de la question
  const readQuestionText = () => {
    console.log("📢 [readQuestionText] Relecture manuelle de la question");
    if (!currentQuestion) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentQuestion.text);
    utterance.lang = "fr-FR";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  // Wrapper pour startListening - arrête la lecture avant
  const handleStartListening = () => {
    console.log("🎤 [handleStartListening] Arrêt de la lecture de la question");
    window.speechSynthesis.cancel(); // Arrêter la lecture de la question
    startListening(); // Démarrer le micro
  };

  if (!questions.length) {
    return (
      <p className="text-sm text-slate-400">
        Session introuvable.{" "}
        <Link to="/dashboard" className="text-primary-400">
          Retour au dashboard
        </Link>
      </p>
    );
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">
          Session d'entretien
        </h1>
        <span className="text-sm text-slate-400">
          {Math.min(currentIndex + 1, questions.length)} / {questions.length}
        </span>
      </div>

      {/* Barre de progression */}
      <div className="h-1.5 w-full rounded-full bg-slate-800">
        <div
          className="h-1.5 rounded-full bg-primary-600 transition-all"
          style={{ width: `${(submitted.length / questions.length) * 100}%` }}
        />
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      )}

      {/* Question courante ou dernière question avec analyse */}
      {(!isFinished || (isFinished && currentAnalysis)) && currentQuestion && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">

          {/* Header question + timer */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">
                  Question {currentIndex + 1}
                </span>
                <button
                  onClick={readQuestionText}
                  className="text-xs px-2 py-1 rounded bg-slate-700 text-slate-300 hover:bg-slate-600 transition"
                  title="Réécouter la question"
                >
                  🔊 Réécouter
                </button>
              </div>
              <p className="text-base font-medium text-slate-100">
                {currentQuestion.text}
              </p>
              <div className="flex gap-2 text-xs text-slate-400">
                <span>{currentQuestion.category}</span>
                <span>·</span>
                <span>{currentQuestion.difficulty}</span>
              </div>
            </div>

            {/* Timer — visible uniquement avant soumission */}
            {!currentAttemptId && (
              <div className="flex flex-col items-center gap-1">
                <TimerRing seconds={seconds} />
                {timerExpired && (
                  <span className="text-xs text-red-400">Temps écoulé !</span>
                )}
              </div>
            )}
          </div>

          {/* Zone de réponse */}
          {!currentAttemptId && (
            <>
              <div className="space-y-2">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <textarea
                      rows={5}
                      placeholder={isListening ? "🎤 Parle maintenant... tes paroles apparaîtront ici" : "Écris ta réponse ici..."}
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      disabled={isListening}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/60 disabled:opacity-50"
                    />
                  </div>
                  
                  {/* Bouton Micro */}
                  {speechSupported && (
                    <button
                      onClick={isListening ? stopListening : handleStartListening}
                      title={isListening ? "Arrêter l'enregistrement" : "Démarrer l'enregistrement vocal"}
                      className={`px-4 py-2 rounded-lg font-medium text-white transition flex items-center justify-center h-10 w-10 flex-shrink-0 ${
                        isListening
                          ? "bg-red-500 animate-pulse hover:bg-red-600"
                          : "bg-purple-600 hover:bg-purple-700"
                      }`}
                    >
                      🎤
                    </button>
                  )}
                </div>

                {/* Erreur de micro */}
                {speechError && (
                  <p className="text-xs text-red-400">
                    {speechError}
                  </p>
                )}

                {/* Indicateur actif */}
                {isListening && (
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    Microphone actif - parle maintenant...
                  </p>
                )}
              </div>

              <button
                onClick={() => handleSubmitAnswer(false)}
                disabled={submitting || !answer.trim() || isListening}
                className="w-full rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-primary-600/30 transition hover:bg-primary-500 disabled:opacity-60"
              >
                {submitting ? "Envoi..." : "Soumettre la réponse"}
              </button>
            </>
          )}

          {/* Réponse soumise — analyse en cours ou directe */}
          {currentAttemptId && !currentAnalysis && (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2">
                <p className="text-xs text-slate-400 mb-1">Ta réponse :</p>
                <p className="text-sm text-slate-200">
                  {submitted[submitted.length - 1]?.answer}
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 py-4">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-400 border-t-primary-600"></div>
                <span className="text-sm text-slate-400">Analyse en cours...</span>
              </div>
            </div>
          )}

          {/* Analyse IA */}
          {currentAnalysis && (
            <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-900/40 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">
                  Analyse IA
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`text-2xl font-bold ${scoreColor(currentAnalysis.score)}`}>
                    {currentAnalysis.score}%
                  </span>
                  <span className="text-xs text-slate-400">
                    {currentAnalysis.mastery_level}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-emerald-400 mb-1">
                    ✅ Points forts
                  </p>
                  <ul className="space-y-1">
                    {currentAnalysis.strengths.map((s, i) => (
                      <li key={i} className="text-xs text-slate-300">• {s}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-medium text-yellow-400 mb-1">
                    ⚠️ Points à améliorer
                  </p>
                  <ul className="space-y-1">
                    {currentAnalysis.improvements.map((imp, i) => (
                      <li key={i} className="text-xs text-slate-300">• {imp}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-xs font-medium text-primary-400">
                      💡 Réponse recommandée
                    </p>
                    <button
                      onClick={lireRecommendation}
                      className={`text-xs px-2 py-1 rounded transition ${
                        isPlayingRecommendation
                          ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                          : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                      }`}
                      title={isPlayingRecommendation ? "Arrêter la lecture" : "Lire à voix haute"}
                    >
                      {isPlayingRecommendation ? "⏹ Stop" : "🔊 Écouter"}
                    </button>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {currentAnalysis.recommended_answer}
                  </p>
                </div>
              </div>

              <button
                onClick={isLast ? handleComplete : handleNext}
                disabled={submitting}
                className="w-full rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-primary-600/30 transition hover:bg-primary-500 disabled:opacity-60"
              >
                {submitting ? "..." : isLast ? "Terminer la session →" : "Question suivante →"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Résumé final */}
      {isFinished && !currentAnalysis && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-sm font-medium text-emerald-300">
              ✅ Toutes les réponses ont été soumises !
            </p>
          </div>
          <button
            onClick={handleComplete}
            disabled={submitting}
            className="w-full rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-primary-600/30 transition hover:bg-primary-500 disabled:opacity-60"
          >
            {submitting ? "Finalisation..." : "Terminer la session →"}
          </button>
        </div>
      )}
    </section>
  );
}

export default InterviewPage;