import { Link } from "react-router-dom";

function ConseilsPage() {
  return (
    <article className="w-full px-8 space-y-8 pb-12">
      {/* EN-TÊTE */}
      <section className="space-y-4 py-8 border-b border-slate-800">
        <h1 className="text-4xl font-bold tracking-tight text-slate-100">
          Guide complet — Réussir ses entretiens techniques
        </h1>
        <p className="text-lg text-slate-400 leading-relaxed">
          Tout ce qu'il faut savoir pour progresser et décrocher le poste de tes rêves.
        </p>
      </section>

      {/* TABLE DES MATIÈRES */}
      <nav className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-sm font-semibold text-purple-400 mb-4">Table des matières</h2>
        <ul className="space-y-2">
          <li>
            <a href="#avant" className="text-sm text-slate-300 hover:text-purple-400 transition">
              1. Avant l'entretien
            </a>
          </li>
          <li>
            <a href="#pendant" className="text-sm text-slate-300 hover:text-purple-400 transition">
              2. Pendant l'entretien
            </a>
          </li>
          <li>
            <a href="#star" className="text-sm text-slate-300 hover:text-purple-400 transition">
              3. La méthode STAR
            </a>
          </li>
          <li>
            <a href="#erreurs" className="text-sm text-slate-300 hover:text-purple-400 transition">
              4. Analyser ses erreurs
            </a>
          </li>
          <li>
            <a href="#progression" className="text-sm text-slate-300 hover:text-purple-400 transition">
              5. Suivre sa progression
            </a>
          </li>
        </ul>
      </nav>

      {/* SECTION 1 : AVANT L'ENTRETIEN */}
      <section id="avant" className="space-y-4 scroll-mt-24">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center">
            <span className="text-lg font-bold text-purple-400">1</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Avant l'entretien</h2>
        </div>

        <p className="text-slate-300 leading-relaxed">
          La préparation est la clé du succès. Bien t'entraîner avant l'entretien te donne 
          confiance et t'aide à performer le jour J. Voici comment bien démarrer.
        </p>

        <div className="space-y-3 pt-2">
          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Prépare ton CV</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Upload ton CV à chaque session</strong> — l'IA analyse tes vraies expériences et génère 
              des questions pertinentes. Plus ton CV est détaillé (projets, technologies, résultats), 
              plus les questions seront spécifiques à ton profil. C'est comme avoir un coach personnalisé.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Recherche le poste</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Comprends bien la fiche de poste</strong> avant de t'entraîner. Identifie les compétences clés 
              demandées et les technologies utilisées. Prépare des exemples concrets de ton CV qui montrent 
              que tu maîtrises ces compétences.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Entraîne-toi régulièrement</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Minimum 3 sessions par semaine</strong> pour voir une vraie progression. La régularité bat 
              l'intensité — mieux vaut s'entraîner 3 fois 20 minutes qu'une fois 2 heures. Ton cerveau 
              a besoin de répétition pour retenir les bons réflexes.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Commence par le niveau Facile</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Si tu débutes, reste en mode Facile</strong> pour prendre confiance. Une fois à l'aise 
              (score moyen &gt; 70%), passe au niveau Moyen. Ne saute pas les étapes — construis tes fondamentaux 
              avant d'augmenter la difficulté.
            </p>
          </div>
        </div>

        <div className="py-4 border-t border-b border-slate-800">
          <p className="text-xs text-slate-500 italic">
            Conseil : Teste d'abord sans préparation pour voir ton niveau de base. Puis refais 
            la même session après 1-2 semaines d'entraînement pour mesurer ta progression réelle.
          </p>
        </div>
      </section>

      {/* SECTION 2 : PENDANT L'ENTRETIEN */}
      <section id="pendant" className="space-y-4 scroll-mt-24">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center">
            <span className="text-lg font-bold text-purple-400">2</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Pendant l'entretien</h2>
        </div>

        <p className="text-slate-300 leading-relaxed">
          L'entretien lui-même demande discipline et structure. Tu dois gérer ton temps, articuler 
          clairement et montrer que tu réfléchis avant de répondre. Voici les règles d'or.
        </p>

        <div className="space-y-3 pt-2">
          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Respecte le timer</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Tu as 2 minutes maximum par question</strong> — c'est le temps réel d'un entretien. 
              Apprends à te structurer rapidement : exposition du contexte (30s), explication de ce que 
              tu as fait (60s), résultat et apprentissage (30s). Le silence tue l'entretien, donc parle 
              même si tu n'es pas 100% sûr.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Structure ta réponse avant de parler</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Prends 30 secondes pour réfléchir</strong> après la question. Dis "Bonne question, 
              laisse-moi un instant pour bien répondre" et organise ta pensée mentalement. Une réponse 
              structurée impressionne plus qu'une improvisation chaotique.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Utilise le micro ou tape ta réponse</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Le micro 🎤 enregistre ta parole</strong> — c'est plus réaliste et ça entraîne ta 
              diction et ta confiance orale. Mais si tu préfères taper, c'est okay aussi. Teste les deux 
              et reste dans celui qui te met à l'aise.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Ne laisse pas le silence durer trop longtemps</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>30 secondes max de silence</strong>. Un recruteur pense que tu doutes. Si tu bloque, 
              dis à haute voix ce que tu penses : "Je réfléchis à un exemple concret..." C'est mieux 
              qu'un silence pesant.
            </p>
          </div>
        </div>

        <div className="py-4 border-t border-b border-slate-800">
          <p className="text-xs text-slate-500 italic">
            Conseil : Enregistre-toi en train de répondre (avec ton téléphone) et réécoute-toi. 
            Tu verras rapidement les tics, les hésitations et les pauses inutiles à corriger.
          </p>
        </div>
      </section>

      {/* SECTION 3 : LA MÉTHODE STAR */}
      <section id="star" className="space-y-4 scroll-mt-24">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center">
            <span className="text-lg font-bold text-purple-400">3</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-100">La méthode STAR</h2>
        </div>

        <p className="text-slate-300 leading-relaxed">
          La méthode STAR est utilisée par les meilleurs recruteurs au monde. Elle te force à structurer 
          ta réponse de façon logique et convaincante. C'est surtout utile pour les questions comportementales 
          (« Raconte-moi un moment où... »).
        </p>

        <div className="space-y-3 pt-2">
          <div className="rounded-lg border-l-4 border-purple-600 bg-purple-600/10 p-4">
            <h3 className="text-slate-100 font-semibold mb-2">S — Situation</h3>
            <p className="text-slate-400 text-sm">
              <strong>Décris le contexte.</strong> Quand était-ce? Où? Quel était ton rôle? 
              Qui était impliqué? (30 secondes max)
            </p>
          </div>

          <div className="rounded-lg border-l-4 border-purple-600 bg-purple-600/10 p-4">
            <h3 className="text-slate-100 font-semibold mb-2">T — Tâche</h3>
            <p className="text-slate-400 text-sm">
              <strong>Explique ton rôle et l'enjeu.</strong> Qu'est-ce qu'on attendait de toi? 
              Quel était le problème à résoudre? (15 secondes)
            </p>
          </div>

          <div className="rounded-lg border-l-4 border-purple-600 bg-purple-600/10 p-4">
            <h3 className="text-slate-100 font-semibold mb-2">A — Action</h3>
            <p className="text-slate-400 text-sm">
              <strong>Détaille ce que TU as fait concrètement.</strong> Les décisions, les étapes, 
              tes initiatives. C'est la plus longue partie. (45 secondes)
            </p>
          </div>

          <div className="rounded-lg border-l-4 border-purple-600 bg-purple-600/10 p-4">
            <h3 className="text-slate-100 font-semibold mb-2">R — Résultat</h3>
            <p className="text-slate-400 text-sm">
              <strong>Montre l'impact concret.</strong> Quel a été le résultat? Chiffres si possible. 
              Qu'as-tu appris? (15 secondes)
            </p>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
          <h4 className="text-slate-100 font-semibold mb-3">Exemple complet</h4>
          <p className="text-slate-300 text-sm mb-3">
            <strong>Question :</strong> "Raconte-moi un moment où tu as dû résoudre un problème complexe 
            en équipe."
          </p>
          <p className="text-slate-400 text-sm space-y-2">
            <span className="block"><strong className="text-slate-300">Situation :</strong> "Lors de mon stage chez XYZ, 
            j'étais en équipe avec 3 développeurs backend pour refondre le système de paiement. L'ancien 
            système était lent et buggé."</span>

            <span className="block"><strong className="text-slate-300">Tâche :</strong> "On devait migrer vers une nouvelle 
            architecture sans perdre les données. C'était critique pour nos 10 000 utilisateurs."</span>

            <span className="block"><strong className="text-slate-300">Action :</strong> "J'ai proposé une approche en deux phases. 
            D'abord, j'ai créé un script de validation des données existantes. Puis j'ai leadé la migration 
            progressivement. J'ai aussi documenté chaque étape pour que l'équipe comprenne. Quand un bug 
            critique a émergé, j'ai coordonné un debug collectif et on l'a fix en 4 heures."</span>

            <span className="block"><strong className="text-slate-300">Résultat :</strong> "La migration a réussi sans perte de données. 
            Le système est maintenant 70% plus rapide. L'équipe m'a demandé de lead les futurs projets 
            d'architecture. J'ai appris l'importance de la communication et de la planification dans les 
            transitions critiques."</span>
          </p>
        </div>

        <div className="py-4 border-t border-b border-slate-800">
          <p className="text-xs text-slate-500 italic">
            Conseil : Avant chaque session, prépare 5-10 histoires STAR sur tes 
            projets/challenges passés. Ça prend du temps au départ, mais tu verras que 80% des 
            questions utilisent STAR.
          </p>
        </div>
      </section>

      {/* SECTION 4 : ANALYSER SES ERREURS */}
      <section id="erreurs" className="space-y-4 scroll-mt-24">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center">
            <span className="text-lg font-bold text-purple-400">4</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Analyser ses erreurs</h2>
        </div>

        <p className="text-slate-300 leading-relaxed">
          Le secret pour progresser, ce n'est pas de passer des tests — c'est d'analyser les résultats 
          et de corriger ses erreurs. Chaque test raté est une leçon gratuite.
        </p>

        <div className="space-y-3 pt-2">
          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Lis toujours la réponse recommandée par l'IA</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Après chaque réponse, clique sur "Écouter"</strong> pour entendre la réponse recommandée 
              lue à voix haute (ou lis-la). Ce n'est pas LA réponse parfaite à copier, mais un modèle du 
              niveau attendu. Comprends pourquoi sa réponse est meilleure que la tienne.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Note tes erreurs récurrentes</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Ouvre un cahier (physique ou digital)</strong> et note les points à améliorer qui 
              reviennent. Par exemple : "Je oublie toujours de donner les chiffres de résultat" ou 
              "Je parle trop rapide, on me comprend pas bien". Quand tu vois un pattern, c'est un signal 
              que tu dois bosser là-dessus.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Rejoue les questions ratées</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Une fois que tu as compris ta faute, représente-toi la même question</strong> quelques 
              jours plus tard. Ne regarde pas ta réponse précédente — essaie de l'améliorer de mémoire. 
              Si tu scores mieux, tu as vraiment progressé.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Compare tes scores session par session</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Va sur le Dashboard et regarde le graphe.</strong> Si ton score moyen monte de session 
              en session, c'est que tu progresses. Si tu stagnes, change ta stratégie d'entraînement 
              (plus de STAR, plus d'écoute des réponses recommandées, etc.).
            </p>
          </div>
        </div>

        <div className="py-4 border-t border-b border-slate-800">
          <p className="text-xs text-slate-500 italic">
            Conseil : Fais une "session zéro" tout seul (sans regarder aucune aide). 
            Puis refais la même session après 3 jours d'analyse. La différence de score te montre 
            exactement combien tu as appris.
          </p>
        </div>
      </section>

      {/* SECTION 5 : SUIVRE SA PROGRESSION */}
      <section id="progression" className="space-y-4 scroll-mt-24">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center">
            <span className="text-lg font-bold text-purple-400">5</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Suivre sa progression</h2>
        </div>

        <p className="text-slate-300 leading-relaxed">
          Progresser c'est comme courir un marathon — tu dois fixer des objectifs réalistes et 
          mesurer tes progrès régulièrement. Sinon tu perds la motivation.
        </p>

        <div className="space-y-3 pt-2">
          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Tes objectifs de score</h3>
            <div className="space-y-2">
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <span className="text-slate-300 font-medium">Score &lt; 50%:</span>
                <p className="text-slate-400 text-sm">Reste en mode Facile. Travaille les fondamentaux 
                (STAR, structure, clarté). Tu n'es pas prêt pour la difficulté suivante.</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <span className="text-slate-300 font-medium">Score 50-70%:</span>
                <p className="text-slate-400 text-sm">Bon début. Continue en mode Facile, puis essaie 
                du Moyen. Tu comprends les bases, affine les détails.</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <span className="text-slate-300 font-medium">Score 70-80%:</span>
                <p className="text-slate-400 text-sm">Très bon. Tu peux monter en difficulté. 
                Continue l'entraînement régulier.</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <span className="text-slate-300 font-medium">Score 80%+:</span>
                <p className="text-slate-400 text-sm">Excellent. Tu es prêt pour les vrais entretiens. 
                Maintiens ce niveau avec 2-3 sessions par mois.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Utilise le Dashboard</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Va sur le Dashboard après chaque session.</strong> Tu vois ton score moyen, 
              ton meilleur score et surtout le graphe qui monte. Ce graphe est ton meilleur ami — 
              il te montre visuellement que tu progresses. Quand tu as un jour sans motivation, 
              regarde ce graphe et dis-toi "Je dois continuer!".
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Fais au moins 3 sessions par semaine</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>La régularité = clé du succès.</strong> Mieux vaut s'entraîner 3×20min par semaine 
              que 1×60min une fois. Ton cerveau retient mieux avec de la répétition. Crée un rituel : 
              par exemple lundi/mercredi/vendredi à 19h. Après 2-3 semaines, c'est automatique.
            </p>
          </div>

          <div>
            <h3 className="text-slate-100 font-semibold mb-2">Célèbre tes petites victoires</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              <strong>Quand tu progresses de 5 points, félicite-toi.</strong> Quand tu utilises STAR 
              pour la première fois et ça marche, c'est une victoire. Ces petites victoires 
              s'additionnent et finissent par un grand succès : ton offre.
            </p>
          </div>
        </div>

        <div className="py-4 border-t border-b border-slate-800">
          <p className="text-xs text-slate-500 italic">
            Conseil : Dans 6 mois, refais une session que tu as fait en début d'entraînement. 
            Tu verras à quel point tu as progressé — c'est spectaculaire.
          </p>
        </div>
      </section>

      {/* CONCLUSION */}
      <section className="space-y-4 py-8 border-t border-slate-800">
        <h2 className="text-2xl font-bold text-slate-100">Commencer maintenant</h2>
        <p className="text-slate-300 leading-relaxed">
          Tu as tous les outils. Il n'y a plus qu'une chose à faire : <strong>commencer.</strong> 
          Upload ton CV, fais ta première session, et analyse tes résultats. Dans 2-3 semaines, 
          tu verras déjà une vraie différence.
        </p>
        <p className="text-slate-400 text-sm">
          Et souviens-toi : <strong>les meilleurs entretiens se préparent, ne se subissent pas.</strong> 
          Bon courage!
        </p>

        <Link 
          to="/dashboard" 
          className="inline-block mt-4 rounded-lg bg-purple-600 px-6 py-2 text-sm font-medium text-white hover:bg-purple-700 transition"
        >
          Retour au Dashboard
        </Link>
      </section>
    </article>
  );
}

export default ConseilsPage;