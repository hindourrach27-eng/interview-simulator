import { useEffect, useRef, useState } from "react";

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const [supported, setSupported] = useState(true);
  const SpeechRecognitionRef = useRef(null);

  useEffect(() => {
    // Vérifier si la Web Speech API est supportée
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    SpeechRecognitionRef.current = SpeechRecognition;
  }, []);

  // Fonction pour créer une NOUVELLE instance de SpeechRecognition
  const createRecognition = () => {
    console.log("🔧 [createRecognition] Création d'une nouvelle instance SpeechRecognition");
    
    if (!SpeechRecognitionRef.current) {
      console.error("❌ [createRecognition] SpeechRecognitionRef.current est null!");
      return null;
    }

    const recognition = new SpeechRecognitionRef.current();
    console.log("✅ [createRecognition] Instance créée:", recognition);

    // Configuration
    recognition.continuous = true; // Continue jusqu'à arrêt manuel
    recognition.interimResults = true; // Résultats temporaires
    recognition.lang = "fr-FR"; // Français

    // Événements
    recognition.onstart = () => {
      console.log("🎤 [onstart] Reconnaissance vocale démarrée");
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event) => {
      console.log("🎤 [onresult] Résultat reçu:", event);
      console.log("   - resultIndex:", event.resultIndex);
      console.log("   - results.length:", event.results.length);
      
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        const isFinal = event.results[i].isFinal;
        
        console.log(`   - Résultat[${i}]: "${transcript}" (final: ${isFinal})`);

        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        }
      }

      // Mettre à jour le texte - accumuler les résultats finaux
      if (finalTranscript) {
        console.log("📝 [onresult] Texte final à ajouter:", finalTranscript);
        setTranscript((prev) => {
          const newTranscript = (prev + finalTranscript).trim();
          console.log("📝 [onresult] Nouveau transcript:", newTranscript);
          return newTranscript;
        });
      }
    };

    recognition.onerror = (event) => {
      console.error("❌ [onerror] Erreur de reconnaissance vocale:", event.error);
      console.log("   - Code d'erreur:", event.error);
      console.log("   - Event complet:", event);
      
      // Ignorer les erreurs "network" - c'est un faux positif courant
      if (event.error === "network") {
        console.log("⚠️ [onerror] Erreur 'network' ignorée (faux positif)");
        return;
      }
      
      if (event.error === "no-speech") {
        setError("Aucune voix détectée. Parle plus fort...");
      } else if (event.error === "aborted") {
        setError(null); // C'est normal si l'utilisateur arrête
      } else if (event.error === "not-allowed") {
        setError("❌ Accès au micro refusé. Vérifie les permissions du navigateur.");
      } else if (event.error === "service-not-allowed") {
        setError("❌ Le micro n'est pas disponible sur cette page.");
      } else if (event.error === "bad-grammar") {
        setError("Erreur de grammaire. Réessaie...");
      } else {
        setError(`Erreur: ${event.error}`);
      }
    };

    recognition.onend = () => {
      console.log("🎤 [onend] Reconnaissance vocale terminée");
      setIsListening(false);
      recognitionRef.current = null; // Nettoyer la référence
    };

    return recognition;
  };

  const startListening = () => {
    console.log("🎤 [startListening] Appel de startListening()");
    
    if (isListening) {
      console.log("⚠️ [startListening] Micro déjà actif, abandon");
      return;
    }
    
    setTranscript(""); // Réinitialiser au démarrage
    setError(null);
    
    try {
      console.log("🎤 [startListening] Création d'une nouvelle instance SpeechRecognition");
      // Créer une NOUVELLE instance chaque fois
      const recognition = createRecognition();
      console.log("🎤 [startListening] Instance créée:", recognition);
      recognitionRef.current = recognition;
      
      if (recognition) {
        console.log("🎤 [startListening] Appel de recognition.start()");
        recognition.start();
        console.log("🎤 [startListening] Micro démarré ✓");
      } else {
        console.error("❌ [startListening] Erreur: createRecognition() a retourné null");
      }
    } catch (err) {
      console.error("❌ [startListening] Exception:", err);
      setError("Impossible de démarrer le micro. Réessaie.");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const clearTranscript = () => {
    setTranscript("");
    setError(null);
  };

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    clearTranscript,
    supported,
  };
}
