# Journal de build aswallet (ex-FidPass)

> Trace de ce qui est livré chaque jour. Pour ta mémoire et la mienne.
> Le plus récent en premier.

---

## 2026-12-18 — Plus de tarifs sur le site

- Section **Tarifs** retirée de la page d'accueil (`PricingSection.tsx` supprimé), ainsi que les liens « Tarifs » du menu et du pied de page.
- JSON-LD : bloc `Product` + `AggregateOffer` (99–299 €) retiré, pour que Google n'affiche plus de prix.
- CGU art. 6 : « tarifs indiqués sur la page Tarifs » → « tarifs communiqués au Commerçant avant toute souscription ».
- Inchangé : offres et prix dans `lib/billing.ts` (page `/settings/billing`, checkout Stripe), bandeau « 1er mois offert ».

---

## 2026-10-28 (soir) — /essai : cas Chicken Spot, visuels par type, 100 % offres gratuites

### Retours client appliqués
- **Logo Instagram** : la photo de profil est repérée sur la capture (avec ou sans IA), recadrée au centre, sans l'anneau de story. Nom commercial au lieu du pseudo (`chickenspotfrance` → « Chicken Spot »), site de la bio lu (chickenspot.com).
- **Points / Remise / VIP ne montrent plus de tampons** : jauge en verre « 2 / 10 points », sceau « REMISE −10 % », plaque « MEMBRE VIP » (`lib/banner-render.tsx`). Libellé de compteur par défaut d'une carte points = « Points » (Apple + Google).
- **Vrai lien d'avis** : fiche Google trouvée par le nom (`findPlace`, France d'abord, homonymes écartés, « Boulangerie Paul Lyon » → fiche PAUL) → `writereview?placeid=`. La fiche retenue est affichée dans les retouches, avec un champ « lien Google Maps » pour la corriger (chaînes à plusieurs adresses). La recherche Google « nom avis » ne sert plus qu'en tout dernier recours.
- **Icône baguette** des tampons redessinée (lue avant comme un « sens interdit »).

### Gratuit
- Gemini uniquement pour les images ; texte via Groq (`GROQ_API_KEY` sur Vercel) ; nom / logo / avis trouvés sans IA d'abord.
- Google Places ne renvoie aucune photo à ce compte (même la fiche de démo de Google) → photo de stock du métier quand le commerce n'en fournit pas.

---

## 2026-10-28 — /essai v2 : réplique Wallet waouh, photo obligatoire, types de carte, Gemini, affiche premium

### Retours client appliqués
- **Aperçu = réplique exacte** Apple Wallet (iPhone) et Google Wallet (Android) dans un téléphone, à partir de la VRAIE bande (`/api/wallet/banner/…?v=<designVersion>`) ; effets : carte qui se pose, inclinaison 3D souris / gyroscope, reflet holographique, tampons qui « pop », confettis. `src/components/essai/*`.
- **Photo obligatoire** dans la bande : photo déposée > capture (photoBox) > site > Google Places > photo de stock du métier (Unsplash vérifiées, sans personne). `brand/photo.ts`, `brand/stock-photos.ts`.
- **Types de carte** Tampons / Points / Remise / VIP (choisis pendant la génération, modifiables ensuite) ; offres écrites par métier × type (`offerFor`, ≤ 36 car.).
- **Retouches en direct** : PATCH `/api/essai/[token]` (type, offre, prénom, nom, couleurs) + POST `/media` (logo / photo) ; mises à jour poussées aux wallets installés. **Réservées au créateur** : cookie httpOnly `essai_k_<token>` vérifié contre `design.essai.edit_key_hash`.
- **Plus aucun message technique** : `warnings` → `suggestions` douces (« Ajoutez votre logo »…).
- **Plus de limite de poids visible** : compression systématique dans le navigateur (Vercel coupe à 4,5 Mo) ; HEIC non décodable → message « JPG ou PNG ».
- **Instagram / Facebook** : capture d'écran du profil → l'IA recadre la photo de profil (logo), lit le nom, mesure les couleurs. Aucun scraping.
- **Sites qui bloquent les robots** (McDonald's, KFC, Domino's) : logo via le service d'icônes Google + nom / métier / couleurs officielles via Gemini (`knownBrand`).
- **Apple (toutes les cartes)** : « Bonjour <prénom> » toujours à gauche, l'offre à droite (secondaryFields). Remise / VIP sans photo : pas de bande vide, offre courte en grand.
- **Google (toutes les cartes)** : nom affiché une seule fois (titre = type de carte), heroImage = bande photo + tampons versionnée, rangée « Bonjour | Notre offre » (classTemplateInfo) sauf cartes > 20 tampons (compteur Google conservé).
- **Affiche PDF** : refaite, TOUJOURS 1 page A4, photo + vrai logo + nom + offre « ticket » + grand QR vectoriel → `/c/<cardId>` (jamais l'éditeur).

### IA = Gemini
- `@google/genai`, clé `GEMINI_API_KEY` (Vercel). Offre gratuite = quota par minute très bas → **relais automatique** `gemini-3.5-flash` → `3.1-flash-lite` → `2.5-flash` → `2.5-flash-lite` (8 s max par modèle, délai côté client uniquement : Google refuse un délai serveur < 10 s). Sans IA : tout se dégrade en silence.
- `GOOGLE_PLACES_API_KEY` (Vercel) : photos réelles + lien d'avis exact depuis un lien Maps.

### Revue
- Revue adversariale (régressions Wallet, sécurité, logique) : 9 défauts confirmés, tous corrigés (dont l'éditeur ouvert à quiconque scannait l'affiche).

---

## 2026-10-27 — « Votre carte de fidélité en 30 secondes » (/essai)

### Le parcours
- **/essai** : on colle un lien (site web, fiche Google Maps, Instagram) ou on envoie une photo (enseigne, logo, capture du profil Insta) → en 3 à 8 s une **vraie carte** aux couleurs du commerce est créée et s'ajoute directement à Apple / Google Wallet (QR sur ordinateur). Accueil : formulaire lien dans le Hero + tous les CTA « Créer ma carte » → /essai.
- **/essai/[token]** : aperçu réel (bannière Satori), ajout au téléphone, 3 tests en direct (tampon / promo / demande d'avis Google — vraies notifications), « Je garde ma carte », rendez-vous WhatsApp, affiche comptoir PDF.
- **« Je garde ma carte »** (/essai/[token]/garder → /register?essai= ou /login?next=) : la carte est copiée, active, dans le commerce du nouveau compte (logo, couleurs, récompense, nom / logo / métier du commerce remplis, onboarding marqué fait). Idempotent. Le compte a ses 30 j offerts.
- **/admin/essais** (super_admin) : liste des essais, sources, couleurs, actions, installation iPhone, cartes gardées. Le commerce interne est exclu des compteurs de /admin.

### Technique
- Extraction de marque `lib/essai/brand/*` : `safe-fetch` (anti-SSRF : DNS résolu + IP épinglée, redirections re-validées, taille/timeout, Instagram/Facebook jamais récupérés), `website` (meta, JSON-LD, manifest, logos img/svg), `maps` (liens courts, nom/coords/CID ; Places API si `GOOGLE_PLACES_API_KEY`), `instagram` (pseudo seulement → conseil capture), `category` (21 métiers + presets), `colors` (palette mesurée sur les pixels, contrastes WCAG), `logo` (badge 512 px, logo typographique via next/og), `ai` (Claude `claude-opus-5-5` via `@anthropic-ai/sdk`, sortie zod, effort low — actif seulement si `ANTHROPIC_API_KEY`), `index` (orchestrateur).
- Cartes d'essai = vraies cartes du commerce interne `aswallet-essai` (créé paresseusement, owner = super_admin), `design.essai` = métadonnées. Pas de migration. Actions de démo bloquées après 7 jours (la carte reste gardable).
- `lib/poster.tsx` extrait de la route d'affiche (réutilisé par /api/essai/[token]/poster). Le cron auto-push ignore le commerce essai.
- **Bug corrigé (prod)** : la bannière de tampons `/api/wallet/banner` plantait (Satori de Next 16 sur une propriété CSS `undefined`) pour toute carte sans photo de bannière.
- `/login?next=` (chemins internes uniquement). Pages `/c/[token]` : nom = `wallet_business_name` en priorité.
- Clés Apple Wallet + `CRON_SECRET` ajoutées sur le nouveau projet Vercel (nouveau `APPLE_WALLET_AUTH_SECRET`).

### Action manuelle requise
- **Migration 013 non appliquée en prod** (`card_instances.last_campaign_message`) → toutes les routes Apple Wallet répondent 404 tant qu'elle manque. À coller dans Supabase SQL Editor.
- Optionnel : `ANTHROPIC_API_KEY` (IA : nom / métier / couleurs depuis une photo) et `GOOGLE_PLACES_API_KEY` (lien d'avis Google exact depuis un lien Maps) sur Vercel.

---

## 2026-10-26 — Nouvelles offres 99 / 149 / 299 € (vente terrain) + demande d'avis Google automatique

### Migration Vercel
- Nouveau projet Vercel `wallet-business` (compte shahingharbi) : les 7 env vars obligatoires recréées (NEXT_PUBLIC_APP_URL = https://aswallet.fr). Stripe / Apple Wallet / Resend / CRON_SECRET restent à recopier depuis l'ancien compte.
- `www.aswallet.fr` vérifié (TXT `_vercel` sur IONOS).

### Offres (modèle commercial en boutique, inspiré de Panthera)
- `lib/billing.ts::PLANS` : **Essentiel 99 €** (1 boutique) / **Pro 149 €** (« Le plus choisi », pilote automatique) / **Multi-boutiques 299 €** (jusqu'à 5 boutiques, carte commune) / **Réseau** sur devis (> 5). Annuel = −20 % (79 / 119 / 239 €/mois).
- Limites réalignées : campagnes push + géo-push (1 emplacement) + demande d'avis dès Essentiel ; relances auto (inactifs, 80 %, anniversaire) = Pro+ ; clients illimités partout ; géo-push Multi-boutiques = 5.
- `PricingSection` : CTA « Prendre rendez-vous » → WhatsApp (`lib/contact.ts`, message pré-rempli avec l'offre) + lien « ou par email ». Plus de checkout Stripe depuis la landing. Mensuel par défaut. Section + liens « Tarifs » + JSON-LD offers remis sur la home.
- **1er mois offert** : pastille dans la section tarifs + badge « Offre de lancement » du hero. S'appuie sur le trial 30 j existant ; `/api/billing/checkout` passe `subscription_data.trial_end = trial_ends_at` → un commerçant qui s'abonne pendant son mois gratuit n'est prélevé qu'à la fin.
- Services humains promis dans les offres : installation sur place, design de la carte, formation, support WhatsApp, conseiller dédié.

### Demande d'avis Google automatique
- Réglages par carte dans `cards.auto_push_settings.google_review` (lien https, message, délai 3/10/30/60 min) — page `/cards/[id]/auto-push`, bloc en tête. Inclus dans toutes les offres.
- Cron minute `/api/cron/review-requests` (`vercel.json`) : clients scannés il y a `delay` min (rattrapage 1 h) → notif wallet avec le lien. **Une seule demande par client** : log `auto_push_log` (trigger `google_review`) inséré avant envoi + index unique partiel.
- Apple : même mécanique que les campagnes (`last_campaign_message` + APNs) + backField permanent « Laissez-nous un avis Google ⭐ ». Google : message `TEXT_AND_NOTIFY` (vraie notif, max 3 / pass / 24 h) + lien dans `linksModuleData`.
- `lib/google-review.ts` : validation + construction du message (le lien n'est jamais tronqué, 200 car. max).
- Toggles de la page pilote automatique corrigés (la pastille ne glissait pas).

### Notifications Android + relances iPhone
- Campagnes et auto-push envoyés en `TEXT_AND_NOTIFY` (avant : `TEXT` → message dans la carte mais pas de sonnerie Android). Repli auto en `TEXT` si Google refuse (quota 3 / pass / 24 h).
- Cron auto-push : les relances (inactifs, 80 %, anniversaire) partent maintenant aussi sur **Apple** (`last_campaign_message` + APNs) — avant, Google seulement. Log cooldown systématique après envoi (sinon un client iPhone-only aurait reçu la relance tous les jours).

### Action manuelle requise après pull
- ~~Appliquer la migration 014~~ : appliquée le 2026-10-26 (vérifié : `google_review` accepté par la contrainte).
- Créer les prix Stripe 99 / 149 / 299 € (+ annuels 948 / 1 428 / 2 868 €) et mettre à jour les 6 `STRIPE_PRICE_ID_*`.

---

## 2026-05-22 — Apple Wallet notif riche (vrai message sur lockscreen) + cooldown 12h

### Phase 2 Apple Wallet : afficher le CONTENU du message campagne sur lockscreen
- **Problème** : depuis la dernière session, les notifs APNs partaient bien aux iPhones, mais le lockscreen affichait juste "Pass mis à jour" — le contenu du message campagne n'était nulle part visible. Le merchant et le client perdaient l'intérêt de la fonctionnalité.
- **Mécanique iOS** : pour qu'iOS affiche un VRAI texte sur le lockscreen, il faut un field (back ou primary) avec `changeMessage: "%@"` ET dont la value change vs le pass local. iOS rend alors le `changeMessage` en remplaçant `%@` par la nouvelle value.
- **Solution** :
  1. Migration `013_campaign_message_field.sql` : `card_instances.last_campaign_message TEXT` + `last_campaign_at TIMESTAMPTZ` + index sur `last_campaign_at` pour le cooldown query.
  2. `lib/apple-wallet.ts` : nouveau backField "announcement" avec `changeMessage: "%@"`. Label dynamique "Annonce du DD/MM/YYYY" (fallback "Annonce"). Value = `last_campaign_message` ou "Aucune annonce pour le moment." (placeholder fixe quand pas de campagne — important : si on n'insère pas le field du tout, iOS ne peut pas détecter de diff plus tard).
  3. Routes `/api/apple-wallet/[instanceToken]` et `/api/apple-wallet/v1/passes/.../[serialNumber]` (PassKit Web Service refetch) : SELECT + propagation de `last_campaign_message` / `last_campaign_at` à `generateApplePassBuffer`.
- **Choix backFields** (et pas primary/secondary) : best practice Apple — le verso de la carte est l'endroit prévu pour les annonces. Évite de polluer le recto. La notif lockscreen marche pareil.

### `/api/campaigns POST` : stamp + cooldown 12h
- **Cooldown 12h par instance** ciblée : avant un envoi, on retire les `card_instances` où `last_campaign_at` est dans les 12 dernières heures. Apple dédupe les refetch trop proches (la notif disparait silencieusement), Google queue mais n'affiche pas. Mieux vaut prévenir le merchant.
- **Stamp AVANT push** : on UPDATE `last_campaign_message` + `last_campaign_at` AVANT de pousser sur APNs. Sinon race : iOS refetch arrive avant le UPDATE et lit l'ancienne value → pas de notif riche.
- **Réponse API** : `{ id, sent_at, recipients, excluded }`. Le merchant voit dans le toast "Campagne envoyée à 47 clients · 3 exclus (notif < 12h)". Cas limite : si tous les ciblés sont en cooldown, toast d'erreur explicite.
- **UI** : `marketing-broadcast.tsx` (page /marketing) + `campaigns-client.tsx` (page /cards/[id]/campaigns) affichent le compte d'exclus.

### Action manuelle requise après pull
- Appliquer `supabase/migrations/013_campaign_message_field.sql` dans Supabase SQL Editor (project `uxlusgikgsufhwnacxkg`).

---

## 2026-05-05 (suite) — Design system overhaul + Geo-push auto + PWA prompt + Navbar login + Audit

### Design system : preview = wallet réel (3 bugs visuels résolus)
- **Diagnostic** : 3 versions divergentes du rendu tampon dans le repo (preview app, wallet réel, status page client). L'autre Claude avait copié-collé partiellement à chaque fois.
- **Bug critique** sur `stamp-display.tsx` (status page client) : tampons REMPLIS rendus avec fond blanc + icône accent (silhouette) au lieu de fill plein accent + icône blanche → littéralement **INVERSÉS** par rapport au wallet réel. Le client voyait tous ses tampons "vides".
- **Bug 2** : `card-preview.tsx` rendait les tampons vides à 55% d'opacité (version pré-fix d'avant-hier) → preview mentait au merchant.
- **Bug 3** : strip image (banner endpoint) avait un fond solide `design.background_color` → divergeait du fond carte sur Google (auto-flip vers sombre) → "carte sombre + bande tampons claire" sur Android.
- **Solution** : nouveau composant `<StampSvg />` dans `components/cards/stamp-svg.tsx` = source de vérité unique pour preview + status page. Reuse les paths SVG de `lib/stamp-render.ts` que partage déjà le banner endpoint server-side → pixel-parity garantie sur les 3 surfaces.
- Strip image : passé en **transparent** (au lieu de fond solide) → Apple et Google posent leur `hexBackgroundColor` derrière → cohérence parfaite entre zone strip et reste de la carte sur chaque plateforme.

### Label tampons custom propagé partout
- Avant : `design.label_stamps` saisi par le merchant n'était jamais utilisé sur les passes réels (hardcode "Tampons" dans `apple-wallet.ts:357`, `google-wallet.ts:170,262`).
- Maintenant : remonte jusqu'à Apple `headerFields` et Google `loyaltyPoints.label`, tronqué à 18 chars. `/api/scan` recharge `label_stamps` depuis `cards.design` pour le PATCH `syncLoyaltyObject`.

### Bug bonus : Apple Wallet refresh perdait les locations
- `/api/apple-wallet/v1/passes/[passTypeId]/[serial]` (refresh après scan via APNs) ne chargeait pas `locations[]` → après chaque scan, le `.pkpass` mis à jour perdait sa géo-push pour la durée de vie de la carte.
- Fix : `fetchPassLocations()` ajoutée à la route refresh.

### Default card design plus safe
- `background_color: "#ffffff"` → `"#1a1a1a"`, `text_color: "#1a1a1a"` → `"#ffffff"`.
- Avant : fond clair par défaut = Apple OK mais Google auto-flippait → preview Apple/Google complètement différentes pour le merchant qui ne touche à rien.
- Maintenant : sombre par défaut → les deux plateformes rendent la même carte.

### Designer UX : notice claire des contraintes Google
- Bloc info ambre dans `step-design.tsx` : "Apple respecte vos 3 couleurs. Google force le texte blanc et flip le fond si trop clair." → plus de surprise quand le merchant teste sur Android.

### Géo-push out-of-the-box (auto-géocode)
- `lib/geocode.ts` : helper Nominatim server-side, sans restriction pays (supporte Algérie, Maroc, Belgique, Suisse, etc., pas seulement FR).
- `PATCH /api/business` : quand l'adresse/ville/CP change, regéocode en background via `after()` et upsert une location nommée "Adresse principale" avec lat/lng. Bypass plan limits — feature offerte à tous les plans (sinon Starter ne pouvait jamais activer geo-push, donc feature jamais utilisée).
- `fetchPassLocations()` la prend automatiquement → les passes Apple/Google embarquent `locations[]` → notif lockscreen quand le porteur passe à <100m du commerce.
- Route `/api/locations/geocode` publique : retrait de `countrycodes=fr`.

### PWA install prompt agressif sur la status page
- Nouveau `components/public/pwa-install-prompt.tsx` : bottom sheet après 4s sur `/c/.../status/...`, dismissible (localStorage).
- Détection plateforme : iOS = instructions Share/Sur l'écran d'accueil (utile pour Algérie sans Apple Pay → pas de double-clic side-button), Android Chrome = `beforeinstallprompt` natif quand dispo, fallback menu.
- Caché si `display-mode: standalone` (déjà installé).
- Killer feature : 1 tap sur l'icône home screen = QR plein écran prêt à scanner. Marche partout pareil.

### Navbar : bouton "Se connecter" visible partout
- Avant : `hidden sm:block` (caché sur mobile) + texte gris discret. Les utilisateurs existants devaient se débrouiller pour trouver `/login`.
- Maintenant : pill bordée visible sur toutes tailles d'écran, contraste fort.

### Live updates Apple/Google instantanés (premier fix de la journée)
- `/api/scan/route.ts` : `pushAppleWalletUpdate` et `syncLoyaltyObject` étaient en `void promise.catch(...)` (fire-and-forget). En serverless Vercel, dès que `NextResponse.json` part, le lambda termine immédiatement et tue l'APNs HTTP/2 push avant qu'il finisse.
- Fix : migration vers `after()` de `next/server` qui étend la durée du lambda jusqu'à ce que les promesses settle. Caissier voit le retour instantanément + Apple+Google poussent vraiment leur live update.

### Strip image : tampons vides visibles (premier fix de la journée)
- `/api/wallet/banner/.../route.tsx::renderStamp()` : tampons vides étaient invisibles sur photo (fill 55% + bord 30% + icône 25%). Passés en blanc opaque + bord accent 1.6px + icône accent 22% + drop-shadow.

### Audit produit complet — 5 pépites critiques restantes
1. `void` lambda kill encore présent dans `/api/install` (bug même que `/api/scan` qu'on vient de fixer) → welcome offer jamais poussée + email merchant "nouveau client" jamais envoyé.
2. Campaigns Pro : `Promise.allSettled` séquentiel sur 2000 destinataires = timeout silencieux après ~20 envois. À batcher avec p-limit + `after()`.
3. Status page + Google Wallet route sans vérif `instance.status` → un merchant ne peut pas réellement révoquer une carte.
4. Race condition double-scan : check de dedup non atomique → 2 caissiers / 1 double-clic = 2 tampons.
5. Storage RLS trop permissive (un merchant peut écraser les assets d'un autre business si UUID connu).

À traiter dans la session suivante.

---

## 2026-05-05 — Fix live updates Apple/Google instantanés + tampons vides visibles

### Bug "live update pas instantané" (Apple+Google)
- **Cause racine identifiée** : dans `src/app/api/scan/route.ts`, `pushAppleWalletUpdate()` était appelé en `void promise.catch(...)` (fire-and-forget). En serverless Vercel, dès que `return NextResponse.json(...)` est exécuté le lambda **termine immédiatement** et tue toutes les promesses pending → l'APNs HTTP/2 push était souvent coupé avant d'avoir fini de se connecter / d'envoyer. Symptôme côté iPhone : la carte ne se mettait à jour qu'à la prochaine ouverture manuelle du wallet, pas instantanément.
- **Fix** : migration vers `after()` de `next/server` (Next 16, stable depuis 15.1). `after()` étend la durée du lambda jusqu'à ce que toutes les promesses settle. Conséquences :
  - Caissier voit le retour "Tampon ajouté" **instantanément** (plus d'attente 0-3s pour le PATCH Google synchrone)
  - Apple APNs + Google PATCH sont **garantis de finir**, même quand la réponse est déjà partie au caissier
  - Email reward (Resend) idem — ne bloque plus le scan
- Aucun changement nécessaire côté Apple PassKit Web Service ni côté Google Wallet API : le code de push lui-même était correct, c'est l'invocation côté serverless qui était cassée.

### Strip image : tampons vides visibles sur photo
- **Cause** : `fill="rgba(255,255,255,0.55)"` + `stroke=accent@30%` + icône `#9ca3af@25%`. Sur fond photo (kebab, pizza, boulangerie…) les tampons vides étaient quasi invisibles. Le client voyait "1/10" et un seul tampon validé sans comprendre la progression visuelle.
- **Fix** dans `src/app/api/wallet/banner/[instanceToken]/[count]/route.tsx::renderStamp()` :
  - Vide SVG : `fill="#ffffff"` (opaque) + `stroke=accent` plein @1.6px + icône accent 22% + `drop-shadow(0 3px 6px rgba(0,0,0,0.22))`
  - Vide image-uploadée : `border: 2px solid accent` + ombre 0.20 (au lieu de 0.08)
  - Suppression de `hexWithAlpha()` devenu inutile
- Validé en typecheck `npx tsc --noEmit` ✓

### Validation à faire en réel par le user
1. Désinstaller la carte test sur l'iPhone (la précédente était installée AVANT le déploiement de `webServiceURL`/APNs → pas enregistrée côté `/v1/devices/.../registrations`)
2. Réinstaller depuis `aswallet.fr/c/[token]/status/[instanceToken]` après le deploy Vercel (~2min)
3. Faire scanner une carte côté tablette caissier
4. Vérifier que l'iPhone se met à jour seul, écran allumé, en quelques secondes
5. Idem côté Android : ouvrir Google Wallet → faire scanner → vérifier que la carte refresh en temps réel sans rouvrir l'app
6. Vérifier dans les logs Vercel `/api/scan` qu'on voit `[apple-push] sending to serial=…, devices=N` avec N≥1

---

## 2026-05-03 — Pricing relaunch + Apple Wallet APNs + design preview Apple/Google + auto-flip + 360° polish

### Pricing (validé)
- 4 plans : **Starter 29€**, **Pro 59€** (badge "Le plus choisi"), **Business 129€** (badge "Meilleur rapport qualité-prix"), **Enterprise** sur devis (mailto contact ventes).
- Toggle Mensuel/Annuel sur `/#pricing`, default = Annuel, **-25%** mis en avant. Annuel = 3 mois offerts (264 / 528 / 1164 €/an).
- Migration 009 appliquée : `businesses.intended_plan` + `intended_interval`. POST `/api/account/intended-plan` persiste juste après signup.
- Migration 010 appliquée : `handle_new_user` bumpé à **30j de trial** + lit `intended_plan/intended_interval` depuis user_metadata. **11 trials existants étendus** de 16j. Bug `gen_random_bytes` (pgcrypto schema) re-fix via md5+random.
- `/register` lit `?plan=&interval=`, redirect `/#pricing` si manquant. Banner plan choisi en haut du form.
- Banner dashboard trial countdown : soft → warning J+25 (≤5j) → danger J+30+ avec lock dashboard read-only. **Les cartes des clients continuent de marcher**, seul le merchant dashboard se verrouille.
- 6 env vars `STRIPE_PRICE_ID_{STARTER,PRO,BUSINESS}_{MONTHLY,ANNUAL}` documentées dans `docs/TODO-manual.md` à set par le merchant dans Stripe Dashboard.
- `/api/billing/checkout` accept `?plan=&interval=`, rejette `enterprise` (force le mailto).

### Apple Wallet — fix couleurs + APNs live updates
- **Fix critique** : `foregroundColor` et `labelColor` étaient hardcodés en blanc (lignes 268+270 de `lib/apple-wallet.ts`), peu importe le `text_color` choisi. Donc fond blanc + texte blanc = invisible. Fix : `autoForeground()` luminance-based + respect explicite de `design.text_color` quand fourni.
- `install-form.tsx` : bouton "Obtenir ma carte" auto-contraste son texte selon `accent_color` via `pickContrast()` (lib/utils). Plus de bouton fantôme quand l'accent est pâle.
- **APNs live updates phase 2** :
  - Migration `005_apple_pass_devices.sql` appliquée (table push tokens, RLS service-role).
  - PassKit Web Service complet : 4 endpoints sous `/api/apple-wallet/v1/*` (devices register/unregister, list updated, get pass, log).
  - `lib/apple-wallet-push.ts` : push HTTP/2 raw via `node:http2` qui réutilise le Pass Type cert comme TLS client cert. Pas de cert APNs séparé. Auto-cleanup stale tokens sur 410. Fire-and-forget après chaque scan.
  - `pass.json` embarque `webServiceURL` + `authenticationToken` HMAC-SHA256 auto-calculé (pas de stockage).
  - `APPLE_WALLET_AUTH_SECRET` (32 bytes hex) ajouté sur Vercel via API.

### Wallet design polish
- **Preview Apple+Google côte à côte** dans le designer → le user a flag "trop tronqué", basculé en **toggle Apple/Google** avec un seul mockup à taille pleine (`<CardPreview platform="both">` rend `<ToggledPreview>`).
- **Layout wallet simplifié** : sous le strip, juste `Bonjour {prénom}` (gauche) + `Notre offre` (droite, gros). Plus de "Prochaine récompense" / "Récompenses dispo" qui polluaient.
- **Fusion `reward_text` + `reward_subtitle`** → un seul champ "Récompense / Offre" (max 60 chars). Migration 011 appliquée (`DROP COLUMN reward_subtitle` vérifié). Apple Wallet adapte la taille du texte selon longueur (≤18 → primaryFields gros / 19-32 → secondaryFields / 33+ → auxiliaryFields).
- **Auto-flip Google Wallet** quand `background_color` clair : `lib/wallet-colors.ts::googleEffectiveBgColor()` bascule auto sur `darken(accent, 0.5)` ou `#1a1a1a` pour garantir la lisibilité (Google n'expose pas de foregroundColor).
- **Strip image** : SVG path partagé via `lib/stamp-render.ts` (`getShapePath` + `getIconPath`) entre preview app et banner endpoint → pixel-parity entre éditeur et wallet réel.
- **Padding adaptatif** sur grilles 12+ tampons (les bords ne collent plus à l'iPhone).
- **Logo merchant** : retrait de la suppression auto du fond blanc (trop bourine, baveait sur dégradés). Hint clair vers remove.bg dans le designer pour PNG transparent.
- **"Propulsé par aswallet"** partout sous QR (preview + Apple altText + Google altText + programDetails). Plus de serial number aléatoire.

### Boomerangme parity (3 features)
- **Geo-Push** (migration 007) : `pass.json.locations[]` Apple + `LoyaltyClass.locations[]` Google. Page `/locations` + géocodage Nominatim gratuit. Gating Starter 0 / Pro 3 / Business 10.
- **RFM segmentation** : `lib/rfm.ts` calcule à la volée 5 segments depuis transactions. Pills + filtres dans `/clients`.
- **Auto-push événementiel** (Pro+) : cron daily 10h, 3 triggers idempotents (`inactive_30d`, `near_reward_80`, `birthday`). UI `/cards/[id]/auto-push` avec variables `{name}/{reward}/{remaining}`.
- **Welcome offer** : `design.welcome_reward` à l'install → `rewards_available=1` + push wallet auto.

### QA 360° + UX
- Password reset : nouvelle page `/auth/reset-password` (parse hash recovery, setSession, updateUser). Avant : email arrivait, mais user landait sur `/dashboard` sans UI pour set le nouveau mdp.
- iOS/Android UA detection sur `/c/.../status` : composant client `WalletButtons` qui n'affiche que le bouton compatible (iOS=Apple, Android=Google, autre=both). SSR-safe.
- 12 palettes preset couleurs dans le designer, toggle "Couleurs personnalisées" pour mode avancé.
- Mobile sticky preview en haut du viewport pendant l'édition (plus besoin de scroll bas/haut).
- Sticky bottom action bar mobile avec `pb-[env(safe-area-inset-bottom)]`.
- Empty states polish dashboard (cards / clients / dashboard).
- Pricing badge "Meilleur rapport qualité/prix" overflowait sur Chrome → fix CSS (`whitespace-nowrap` + `pt-8/9`).
- Aucun chiffre social inventé (suppression des badges fake "+32% de retour" / "x2 mardi soir" / "Top 10% CA" dans `UseCasesSection`).

### Compte test admin
- `test@aswallet.fr` / `aswallet2026` — Business plan débloqué 100 ans, onboarding skip, accès toutes features payantes.

---

## 2026-05-02 — Geo-push + RFM segmentation + Auto-push événementiel

### Geo-push (Boomerangme parity)
- Migration `007_locations_and_birthday.sql` appliquée Supabase : `locations.relevant_text`, `clients.birthday`, `cards.auto_push_settings JSONB`, table `auto_push_log` + RLS. Réuse de la table `locations` existante (au lieu de créer `business_locations`).
- `lib/locations.ts::fetchPassLocations()` : helper qui charge les POS actifs et les normalise au format `{ latitude, longitude, relevantText }`.
- `lib/apple-wallet.ts` : embed `pass.json.locations[]` (max 10, iOS notif lockscreen à <100m).
- `lib/google-wallet.ts` : embed `LoyaltyClass.locations[]` (Android notif).
- API CRUD `/api/locations` + `/api/locations/[id]` (gating Starter=1 / Pro=3 / Business=10).
- Géocodage gratuit via Nominatim OSM (`/api/locations/geocode?q=`) avec User-Agent + rate-limit.
- Page `/locations` (sidebar "Localisations" + icône MapPin) — liste + add/edit/delete + toggle actif.

### RFM segmentation
- `lib/rfm.ts::computeRfmSegmentFromVisits()` : segments `champion / loyal / at_risk / lost / new` calculés à la volée depuis les transactions `stamp_add` (pas de table dédiée).
- API `/api/clients/segments` retourne les 5 listes.
- Page `/clients` enrichie : pills horizontales pour les 5 segments avec emoji + count, badge segment dans la colonne "Statut".

### Auto-push événementiel (Pro+)
- Cron `/api/cron/auto-push` planifié à 10h via `vercel.json` (`0 10 * * *`).
- 3 triggers : `inactive_30d` (cooldown 30j), `near_reward_80` (cooldown 7j), `birthday` (cooldown 365j).
- Idempotence via `auto_push_log` (clé `card_instance_id × trigger × sent_at`).
- Push live wallet via `syncLoyaltyObject(message)` (Google Wallet). Apple : back-of-card uniquement (APNs non implémenté).
- UI `/cards/[id]/auto-push` : 3 toggles + textarea avec variables `{name}`, `{reward}`, `{remaining}`. API `PUT /api/cards/[id]/auto-push` persiste dans `cards.auto_push_settings`.
- Champ `birthday` éditable inline sur `/clients/[id]` via API `PATCH /api/clients/[id]`.

---

## 2026-04-25 — Apple Wallet live + Stripe + Resend + Sentry + Onboarding + Push campaigns + Demo

### Apple Wallet (END-TO-END LIVE)
- Apple Developer Program souscrit (99 USD/an), Apple ID validé.
- **Pass Type ID** : `pass.fr.aswallet.loyalty` créé.
- **Team ID** : `P46VQPFRPC`.
- Cert workflow réalisé sur Windows via `openssl` (pas besoin de Mac) : génération clé privée RSA + CSR → upload sur portail Apple → download `pass.cer` → conversion DER→PEM → encodage base64 des 3 fichiers (WWDR G4 + signer cert + clé privée).
- 5 env vars Apple Wallet uploadées sur Vercel via API : `APPLE_TEAM_ID`, `APPLE_PASS_TYPE_ID`, `APPLE_WALLET_WWDR_BASE64`, `APPLE_WALLET_SIGNER_CERT_BASE64`, `APPLE_WALLET_SIGNER_KEY_BASE64`.
- `lib/apple-wallet.ts` + `/api/apple-wallet/[instanceToken]/route.ts` : génère le `.pkpass` via `passkit-generator` v3.5, type `storeCard`, primaryFields=Récompense, headerFields=Tampons X/Y, secondaryFields=Récompenses dispo, backFields=lien web + support, QR code, background color depuis `design.accent_color`.
- `public/apple-wallet/icon{,@2x,@3x}.png` + `logo{,@2x,@3x}.png` : générés depuis `public/icon.svg` via `scripts/gen-apple-wallet-icons.mjs` (sharp).
- Bouton "Ajouter à Apple Wallet" sur `/c/[token]/status/[instanceToken]` à côté du Google Wallet.
- `.gitignore` : `.apple-wallet/` exclu (clé privée + .cer + .p12 jamais commit).

### Stripe billing (complet)
- Migration `002_billing.sql` appliquée Supabase via Management API : colonnes `stripe_*`, `subscription_*`, `trial_ends_at` sur `businesses` + table `stripe_events` (idempotence webhook). Trigger `handle_new_user` met automatiquement trial 14j.
- `lib/stripe.ts` + `lib/billing.ts` : SDK + plan limits (Starter 1 carte/200 clients, Pro 5/2000+segments+campaigns, Business unlimited+multi-employés), `getPlanLimits()`, `requirePlan(business, feature)`.
- `/api/billing/checkout` (POST) → Stripe Checkout Session subscription mode.
- `/api/billing/portal` (POST) → Customer Portal (cancel/upgrade/payment).
- `/api/billing/webhook` : signature-verified, idempotent via `stripe_events`, handle `checkout.session.completed`, `customer.subscription.{created,updated,deleted}`, `invoice.payment_failed`.
- `/settings/billing` : plan en cours, trial countdown, banner past_due, upgrade/downgrade, factures Stripe.
- Middleware : gate trial-expired (read-only access /settings/billing + /dashboard).
- PricingSection CTAs branchés sur checkout (auth-required + plan).
- **Reste à faire (toi)** : créer compte Stripe, 3 produits, 6 price_ids, paste les 9 env vars Vercel.

### Resend transactional emails
- `lib/email.ts` : wrapper `sendEmail({to, template, data})`.
- `src/emails/*.tsx` : 6 templates react-email (welcome, card-installed, reward-earned, trial-expires-soon, invoice-payment-failed, password-reset). Brand yellow + beige.
- `/api/scan` : envoie reward-earned au customer après unlock.
- `/api/install` : envoie card-installed au merchant.
- `/api/cron/trial-expires-soon` : cron Vercel daily 9am qui notifie les merchants J-3.
- `vercel.json` avec config crons.
- **Reste à faire (toi)** : compte Resend, vérifier domaine `aswallet.fr` (DNS), API key Vercel.

### Sentry monitoring
- `instrumentation.ts` + `sentry.{client,server,edge}.config.ts`.
- `next.config.ts` wrap `withSentryConfig`.
- `src/app/global-error.tsx` pour reporter les erreurs critiques.
- `onRequestError` export (compat Next 16 → fallback `captureRequestError`).
- **Reste à faire (toi)** : signup sentry.io, DSN dans Vercel.

### Vercel Analytics + SpeedInsights
- `@vercel/analytics` + `@vercel/speed-insights` mounted dans `app/layout.tsx`.
- Free tier auto-actif. Aucune config user.

### SEO + a11y baseline
- `metadata` enrichie : keywords, OG image dynamique via `/api/og` (next/og), Twitter card, alternates canonical, `metadataBase`.
- Skip-to-content link a11y dans `layout.tsx` (visible focus uniquement).
- `main#main-content` + `tabIndex=-1` pour focus management.

### Onboarding flow 3-step
- Migration `003_onboarding.sql` appliquée : `businesses.onboarding_completed_at` + `onboarding_data` JSONB.
- `(onboarding)/onboarding/page.tsx` + `onboarding-wizard.tsx` : 3 étapes (Bienvenue + questions métier, Créer ma première carte, Imprimer le QR poster).
- `/api/onboarding/complete` + `/api/onboarding/answers` + `/api/onboarding/poster/[cardId]` (PDF imprimable QR + branding).
- Middleware redirect `/dashboard` → `/onboarding` si pas complété.

### Push campaigns Boomerangme-style (la feature signature)
- Migration `004_campaigns.sql` appliquée : table `campaigns` (card_id, message, segment, recipients_count, sent_at) + RLS owner-only + index.
- `/api/campaigns` POST/GET + `/api/campaigns/segment-counts` : segments `all` / `inactive_30d` / `has_reward` / `never_redeemed`. Pour chaque instance ciblée, `syncLoyaltyObject` est appelée avec un `messages[]` → Google Wallet envoie une notif push silencieuse au tel du porteur.
- `/cards/[id]/campaigns` : composer 200 chars + dropdown segment + histogramme live des 4 segments + historique des campagnes envoyées. Tab "Campagnes" sur `/cards/[id]`.
- Plan-gated : Pro+ uniquement (Starter voit teaser + CTA upgrade).
- `lib/google-wallet.ts` : `syncLoyaltyObject(token, stamps, rewards, appUrl, message?)` étendu avec `messages[]` pour push silencieux Google.
- Apple Wallet APNs phase 2 (cert APNs séparé) → noté TODO, pas bloquant.

### Welcome offer auto
- `design.welcome_reward` (textarea optionnel dans `step-design.tsx`).
- Au moment de l'install d'une carte avec welcome_reward set, `rewards_available=1` automatique + push wallet "Bienvenue ! Voici votre offre".

### Demo public `/demo` (no auth)
- Playground 2 cols desktop / stacked mobile : controls (nom commerce, accent color picker, industry, nb tampons, reward_text) + `card-preview` live.
- CTA bottom "Lancer mon vrai compte" → `/register?business=X&color=Y&industry=Z` (prefill).
- Boutons "Tester maintenant (sans compte)" dans Hero + CTASection.

### Empty states polish (fini "MVP feel")
- `/cards` (no cards) : illustration `CreditCard` + "Créez votre première carte" + CTA.
- `/clients` (no clients) : `Users` icon + "Aucun client pour le moment" + CTA voir cartes.
- `/dashboard` (no data) : `BarChart3` + "Vos statistiques arriveront bientôt" + CTA scanner.

### Validation
- `npx tsc --noEmit` ✅
- `npm run build` ✅ (Compiled successfully in 11.5s)
- Vercel deploy `7ea05dc` ✅ READY sur prod.
- 4 migrations appliquées Supabase confirmées via API (colonnes vérifiées).

---

## 2026-04-23 — Production polish : security, RGPD, Google Wallet live sync, CRO, responsive, accents

### Google Wallet : carte live + tampons visuels (technique Boomerangme)
- **Sync automatique après scan** — `lib/google-wallet.ts` : nouvelle fonction `syncLoyaltyObject(token, stamps, rewards, appUrl)` qui PATCH `/loyaltyObject/{id}` via service account. Appelée depuis `api/scan/route.ts` après chaque tampon ajouté. Silencieux sur 404 (user n'a pas ajouté la carte au Wallet) + timeout 3s.
- **heroImage dynamique par instance** — nouveau endpoint `src/app/api/wallet/banner/[instanceToken]/[count]/route.tsx` qui rend un **PNG 1032×336** via Next `ImageResponse` (`next/og`). Grid de tampons **matchant la preview de l'app** : shape (circle / squircle / shield / star / hex) en SVG inline, icône (14 variants de `lib/stamp-icons.tsx` inlinées : check, star, heart, coffee, pizza, flower, scissors, crown, leaf, gift, baguette, kebab, diamond, sparkle). Si le commerçant a uploadé `stamp_active_url` / `stamp_inactive_url`, ce sont eux qui s'affichent.
- **URL = cache-buster** : le `count` dans le path change à chaque scan → Google refetch → le wallet affiche le nouveau visuel en live.
- **Contraintes Satori respectées** : flexbox only, SVG inline, pas de `clip-path` / `mask` / grid CSS.
- **DB source de vérité** : le `count` URL sert uniquement au cache-bust ; le renderer lit toujours `stamps_collected` depuis Supabase.
- **Fallback logo obligatoire** — `lib/google-wallet.ts` : si le commerçant n'a pas de logo, fallback automatique sur `https://aswallet.fr/icon.svg` (sinon Google refuse la création de class avec "LoyaltyClass cannot be created without a program logo" — c'était le bug "erreur est survenue" au Save final, 11 cartes sur 15 étaient cassées).
- **Pré-création des classes** — nouveau script `scripts/sync-wallet-classes.mjs` : itère toutes les cartes Supabase et crée la class Google Wallet correspondante via l'API (POST `/loyaltyClass`). Plus fiable que le JWT-embedded insert. Run une fois = 15/15 classes APPROVED.
- **Scripts diag** : `scripts/list-classes.mjs`, `scripts/debug-card-class.mjs`, `scripts/promote-classes.mjs` (DRAFT → UNDER_REVIEW).

### Security baseline SaaS
- **Headers** (`next.config.ts`) : HSTS, X-Content-Type-Options, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy (camera self, micro/geo/payment off), CSP en **Report-Only** (TODO : flip en enforcing après vérif).
- **Rate limiting in-memory** (`lib/rate-limit.ts`) : sliding window per-IP. Appliqué sur `/api/upload` (20/min), `/api/redeem` (20/min), `/api/install/[token]` (5/min), `/api/invitations/[token]/accept` (5/min). Module-scoped Map — migrable vers Upstash Redis plus tard.
- **Env guard** (`lib/env.ts`) : validation des 7 env vars obligatoires au runtime prod (avertit hors prod, ne bloque pas le build CI).
- **SEO baseline** : `src/app/robots.ts` (disallow `/api/`, `/dashboard/`, etc. + lien sitemap) + `src/app/sitemap.ts` (pages publiques seulement).
- **Error boundary global** (`src/app/error.tsx`) : copy FR propre, plus de stacktrace en prod.

### RGPD / CNIL full compliance
- **`/mentions-legales`** (NEW, LCEN) : éditeur Shahin Gharbi SIRET 903 950 210 00026, hébergeur Vercel (USA), hébergement DB Supabase (EU Irlande), TVA non-assujetti.
- **`/privacy`** : rewrite complet — tableau finalités / bases légales / durées (art. 6 RGPD), liste sous-traitants (Supabase, Vercel, Google, IONOS) avec SCCs, 8 droits RGPD, CNIL.
- **`/terms`** : ajout art. 7 (responsable vs sous-traitant art. 28 RGPD, DPA sur demande) et art. 8 (durée, portabilité, sort des données).
- **`/settings/data`** (dashboard) : bouton **Exporter mes données** (JSON complet download) + bouton **Supprimer mon compte** (confirmation `SUPPRIMER`). APIs `/api/account/export` GET + `/api/account` DELETE.
- **Install form consent** : checkbox consentement obligatoire avant install d'une carte + vérification server-side.
- **Cookie notice** : toast discret one-time dismissible (pas de bannière RGPD lourde car on utilise uniquement des cookies techniques).

### Landing CRO overhaul
- Hero : headline commerce-focused, CTA unique above-the-fold, avatar stack DiceBear, trust line "14 jours sans CB". Bouton "Voir un exemple" (mort) remplacé par "Voir une démo" qui scroll sur `#how-it-works`.
- 3 nouvelles sections : **TrustBar** (🇫🇷 Europe + RGPD + chiffrement), **UseCasesSection** (6 industries avec photos Unsplash halal-friendly : kebab / boulangerie / coiffeur-scissors / pizza / fleurs / VIP + badge metrics), **FAQSection** (8 objections types).
- HowItWorks : connecteurs dashed desktop + flèches mobile, chips "5 min"/"1 min" par étape.
- Pricing : badge "Le + populaire" sur Pro, reassurance shield "Essai 14j sans engagement".
- CTA finale : dark + yellow highlight.
- **SocialProofSection** : marquee infini de 11 vrais logos SVG (Starbucks / McDo / Nike / Adidas / Air France / SNCF / Fnac / IKEA / Carrefour / Zara / Uniqlo) via Simple Icons CDN — **logos en couleur native**, opacity 90%. Plus de "Captain Wallet" cités nulle part.
- Nouvel ordre : Navbar → Hero → TrustBar → SocialProof → WhyWallet → HowItWorks → Features → UseCases → WalletStats → Pricing → FAQ → CTA → Footer.

### Responsive A à Z (mobile-first, 375px)
- `ui/input` + `ui/dropdown` + `ui/button` : `h-11` + `text-base sm:text-sm` (pas de zoom iOS au focus), touch target 44px.
- Dashboard : KPIs cramped → `p-4 sm:p-6`, wizard step indicator compact + `overflow-x-auto`, tabs scrollables, forms stack → `flex-col sm:flex-row`.
- Landing : hero mockup s'affiche en-dessous du copy sur mobile (`order-2 lg:order-1`), tailles fluides (`text-[30px] sm:text-[40px] lg:text-[58px]`), marquee `overflow-hidden`.
- Install flow `/c/[token]` : banner `h-40 sm:h-48`, `max-w-lg mx-auto`, truncate sur noms longs.
- Scanner, auth, settings, card editor, card preview : paddings + gaps + fonts fluides.

### Accents FR (sweep ~90 fichiers)
- Landing + dashboard + auth + légal + scanner + constants + card editor + API errors.
- Mots corrigés : fidélité, proximité, créer, gérer, déjà, après, très, récompense, paramètres, données, commerçant (ç!), employé, téléphone, accès, Chambéry, étape, zéro, même, réel, fonctionnalités, spécifique, sécurité, activité, durée, expérience, dernière, numéro, télécharger, nécessaire, vérifier, autorisé, complet/complète, légal/légale, éditeur, déconnexion, réservation, rétention, délai, été, Éditeur, etc.

### Google OAuth login/register
- `src/components/auth/google-auth-button.tsx` + `src/app/auth/callback/route.ts` (exchange code for session + guard open-redirect).
- Provider Google activé côté Supabase via Management API (PATCH `/config/auth`).
- Client ID / Secret Google Cloud + consent screen publié en production.

### Domaine aswallet.fr fully live
- Vercel env `NEXT_PUBLIC_APP_URL=https://aswallet.fr` set sur les 3 environnements.
- DNS IONOS : `A @ → 76.76.21.21`, `CNAME www → cname.vercel-dns.com`, records IONOS Default Site supprimés. MX/SPF/DMARC/DKIM mail inchangés.
- Vercel domaines `aswallet.fr` + `www.aswallet.fr` attachés et vérifiés.
- Google Wallet issuer approuvé production par Navya (support team Google Wallet API).
- Business profile Google Pay & Wallet Console mis à jour : Corporate website `https://aswallet.fr`, support URL `https://aswallet.fr/contact`.

### Assets cleanup
- Suppression des 5 SVG template Next (next/vercel/file/globe/window).
- Photo coiffeur (visage) remplacée par photo scissors (halal-friendly).
- `.gitignore` : pattern `.tmp-*` pour éviter leak de secrets passés par tmpfiles.

### Validation
- `npx tsc --noEmit` ✅ à chaque commit.
- 8 commits pushés : `8772254` rebrand+OAuth, `36c26f1` wallet finalisation, `8eeb099` fallback logo, `55afb81` security+RGPD+landing cleanup, `1ba870c` CRO landing + sync tampons, `390623c` tampons visuels wallet + LP polish, `3ad0336` responsive LP + wallet banner design, `af807c6` responsive dashboard + accents partiels, `5799f23` accents app-wide.

### À faire (manuel)
- **Apple Wallet** : nécessite Apple Developer Program (99 USD/an, 24–48h approbation), Pass Type ID + cert .p12. Je peux faire tout le code .pkpass + l'export du cert via openssl (pas besoin de Mac), user doit s'inscrire et payer.
- **Mailbox `contact@aswallet.fr`** : à créer côté IONOS (MX déjà en place).
- **Custom SMTP Supabase** pour emails auth (optionnel — amélioration cosmétique des emails de confirmation).
- **Révoquer tokens temporaires** : Vercel PAT + Supabase PAT qui ont transité par la conv (job fait).
- **CSP enforcing** : passer de `Content-Security-Policy-Report-Only` → `Content-Security-Policy` après soak.

---

## 2026-04-21 — Rebrand FidPass → aswallet + domaine aswallet.fr

### Rebrand complet (sans casser le code)
- Nom affiché partout : **aswallet** (minuscule)
- `package.json` + `package-lock.json` : `name` → `aswallet`
- Manifest PWA (`src/app/manifest.ts`) : `name` + `short_name` → `aswallet`
- Layouts (`app/layout.tsx`, `(public)/layout.tsx`, `(auth)/layout.tsx`, `(scanner)/layout.tsx`) : titres, templates et logos textuels
- Composants UI (`sidebar.tsx`, `mobile-nav.tsx`) : brand name
- Landing (`Navbar.tsx`, `Footer.tsx`, `FeaturesSection.tsx`, `HowItWorksSection.tsx`) : brand, email, mockup URL
- Pages legal (`terms`, `privacy`, `contact`) : toutes les mentions + `contact@fidpass.fr` → `contact@aswallet.fr`
- Camera scanner : `REGION_ID` renommé en `aswallet-qr-region`
- Scripts demo (`scripts/create-demo-class.mjs`) : `issuerName` + `programName`
- SQL (`supabase/migrations/001_initial_schema.sql`) : commentaire d'en-tête
- Docs (`CLAUDE.md`, `README.md`, `docs/*`) : titres + mentions mises à jour

### Dossier repo laissé intact
- Le dossier racine s'appelle toujours `fidpass/` → éviter de casser les chemins absolus (CLAUDE path, `.vercel` link, scripts, etc.). Le rebrand est purement cosmétique côté code.

### Domaine & DNS
- Domaine acheté : `aswallet.fr` (IONOS)
- Côté Vercel : ajouter `aswallet.fr` + `www.aswallet.fr` comme custom domains sur le projet `wallet-business`
- Côté IONOS DNS : `A @ → 76.76.21.21`, `CNAME www → cname.vercel-dns.com`. Supprimer `AAAA @` + `TXT _dep_ws_mutex` (résidus IONOS Default Site). **Garder** tous les records MX/SPF/DMARC/DKIM (mail).
- Env Vercel à mettre à jour : `NEXT_PUBLIC_APP_URL=https://aswallet.fr`

### Validation
- `npx tsc --noEmit` à relancer après ce rebrand
- `npm run build` à relancer — aucune logique métier touchée, juste des strings

---

## 2026-04-20 — Refonte UX/UI carte wallet + QR/PDF417 + scanner raccourci

### Preview mockup (`card-preview.tsx`) refait de zéro
- Rendu type **Apple Wallet / Google Wallet** (au lieu d'un faux iPhone générique) avec toggle iOS/Android
- **Vrai QR code** généré côté client via `qrcode` npm + `useEffect` (avant : fausses barres `Math.random()` à chaque render)
- **PDF417 en SVG** propre : grille 6×56 cellules, guard-bars symétriques, centré à 85 % du conteneur, `shapeRendering="crispEdges"`. Déterministe (seed depuis la valeur) donc stable au render.
- Overlay gradient automatique sur la bannière pour garantir la lisibilité du texte quelle que soit la photo uploadée
- Calcul `luminance(bg)` pour auto-choisir la couleur de texte (contraste WCAG) sur les accents
- Accepte `barcodeType` en prop, propagé depuis `StepSettings.barcodeType` → la preview change vraiment (bug #1 corrigé)

### Bibliothèque de tampons stylisés
- `lib/stamp-icons.tsx` : 14 icônes SVG inline (check, star, heart, coffee, pizza, flower, scissors, crown, leaf, gift, baguette, kebab, diamond, sparkle)
- `stamp-display.tsx` refait : supporte `iconKey`, `shape` (circle / squircle / shield / star / hex via `clip-path`), `activeImageUrl` / `inactiveImageUrl` pour images custom
- Animation `animate-stamp-pop` appliquée sur les tampons collectés (avant : classe définie mais jamais utilisée)
- `constants.ts` : `DEFAULT_CARD_DESIGN` étendu avec `stamp_icon` et `stamp_shape`

### Images réelles dans les templates
- `lib/card-templates.ts` : **11 templates avec photo Unsplash** (kebab, boulangerie, pizzeria, café, restaurant, institut, pressing, fleuriste, épicerie, vip, remise) — toutes vérifiées 200 OK, **contrainte : aucun visage, aucune awra** (commerce halal-friendly)
- Coiffeur / barbier / scratch laissés sans photo par défaut pour que le commerçant choisisse lui-même (éviter l'écueil du visage)
- La photo est câblée dans `design.banner_url` du template → quand on sélectionne le modèle à l'étape 1, l'aperçu à droite affiche **automatiquement** la photo en bannière avec overlay
- `step-template.tsx` : mini-mockup wallet par template (strip coloré + tampons actifs + code-barres) sur fond photo

### Design step enrichi
- Picker d'icône de tampon (grille 7×2) et de forme (grille 5 : rond / squircle / écusson / étoile / hexagone)
- Uploads "Tampon actif" / "Tampon vide" optionnels (remplacent l'icône si présents)
- Hints explicites : "Un voile sombre sera ajouté pour lisibilité" sur l'upload bannière

### Page détail carte `/cards/[id]`
- **`share-card.tsx`** (nouveau) : remplace le bloc URL qui débordait de l'écran
  - URL tronquée intelligemment via `shortenUrl()` (host + dernier segment compacté : `localhost:3000/c/6e2e…d0e9c`)
  - Bouton **Copier** (navigator.clipboard) avec feedback ✓ + toast
  - Bouton **Partager** (navigator.share sur mobile, fallback copie)
  - Bouton **Ouvrir** (target=_blank)
- **`activate-button.tsx`** (nouveau) : bouton client-side avec `fetch` + toast + `router.refresh`. Avant : `<form method="POST">` HTML → le navigateur redirigeait vers la réponse JSON brute "carte activée" (bug #7 corrigé)
- L'Info tab affiche maintenant dynamiquement `CARD_TYPES[card_type].label` (avant codé en dur "Tampon")
- Le preview reçoit `businessName` (lu depuis `businesses.name`) et `barcode_type`

### Google Wallet respecte `barcode_type`
- `google-wallet.ts` : nouveau param `barcodeType` → `type: "PDF_417"` si `pdf417`, sinon `"QR_CODE"` (avant codé en dur QR_CODE → bug #1 étendu)
- Route `/api/google-wallet/[instanceToken]` lit `cards.barcode_type` et le passe

### Status page public `/c/[token]/status/[instanceToken]`
- Header avec bannière + double overlay (accent gradient + dark) pour garantir contraste sur photo
- Ring blanc sur le logo (`ring-2 ring-white/30`) pour un rendu plus premium
- `StampDisplay` reçoit `iconKey`, `shape`, `activeImageUrl`, `inactiveImageUrl` du design

### Edit form
- Migration des messages inline rouge/vert vers `useToast()`
- Passe `barcodeType` au preview

### Scanner accessible en 1 clic
- **CTA noir "Scanner" dans le topbar** (visible sur toutes les pages dashboard, icône `ScanLine`)
- Entrée dédiée dans la sidebar desktop (highlight noir, position entre Cartes et Clients)
- Entrée identique dans la mobile-nav

### Validation
- Dev server compile à chaque édition ✓
- Toutes les routes répondent 200
- Push `662ae2c` → `origin/main` → Vercel auto-deploy ✓

### Bugs corrigés
- Preview affichait toujours de fausses barres aléatoires, peu importe le type de code choisi → vrai QR / vraie PDF417
- Banner image sans overlay → texte illisible sur image sombre
- URL de partage dépassait l'écran, pas cliquable → bloc avec copy/share/open
- Activation redirigeait vers page JSON brute → bouton client + toast
- Google Wallet ignorait `barcode_type` → respecte le choix utilisateur
- `StampDisplay` props `style={color}` passé à `Icon` qui n'accepte que `className` → `style` remonté sur le wrapper

### À faire (manuellement)
- Quand le domaine perso est prêt : ajouter dans l'`origins` du JWT Google Wallet + notifier `google-wallet-passes-support@google.com`
- Scanner via caméra ne supporte que QR pour l'instant (html5-qrcode) — si besoin PDF417 : évaluer `@zxing/browser` ou `quagga2`

---

## 2026-04-17 — Landing + 3 nouveaux types + dashboard complet + segments

### Landing page (`/`)
- Portée depuis `ai-website-cloner-template/` dans `src/components/landing/`
- 9 sections : `TopBanner`, `Navbar`, `HeroSection`, `SocialProofSection`, `WhyWalletSection`, `HowItWorksSection`, `FeaturesSection`, `WalletStatsSection`, `PricingSection`, `CTASection`, `Footer`
- Fonts locales chargées dans `layout.tsx` : Ginto Nord (titres), Maison Neue (corps), Maison Neue Extended (boutons/labels). Fichiers copiés dans `public/fonts/`
- `globals.css` étendu : palette beige (#f9f7f0), jaune (#fff382, #ffe94d), dark (#1a1e22), variables CSS exposées dans `@theme inline`
- Tous les CTAs pointent vers `/login` ou `/register` (Link Next, pas anchors)
- `CTASection` : formulaire email + nom commerce qui pré-remplit `/register?email=…&business=…`
- `RegisterPage` : `useSearchParams` pour récupérer ces query params (wrappé dans `<Suspense>` pour le build)
- `app/page.tsx` : redirect `/dashboard` si user loggé, sinon `<LandingShell />`
- Middleware : suppression du redirect `/` → `/login` qui empêchait la landing de s'afficher

### Dashboard refait (Phase 5 à 100%)
- `app/(dashboard)/dashboard/page.tsx` accepte `searchParams.range`
- Filtres temporels pill : Aujourd'hui / 7 j / 30 j / 12 mois
- 4 KPIs avec **comparaison vs période précédente** (% delta + tendance) : Clients, Cartes actives, Scans, Récompenses
- `ScansChart` retravaillé : barres journalières, tooltip au hover, échelle adaptive
- Bloc "Top cartes" (5 plus scannées sur la période)
- Activité récente (8 dernières transactions avec nom client + carte)
- `lib/range.ts` : utilitaire serveur `rangeToDates(range)` (extrait du composant client pour éviter l'erreur server/client)
- `RangeFilter` : composant client séparé qui push les query params

### Phase 6 — Polish à 100%
- `components/ui/skeleton.tsx` + 3 fichiers `loading.tsx` (dashboard, cards, clients)
- Animations CSS dans `globals.css` : `stamp-pop`, `celebrate`, `confetti-fall`, `fade-in-up`
- `components/scanner/confetti.tsx` : 40 particules qui tombent quand récompense gagnée
- Scanner page : `<div className="animate-celebrate">` sur le bloc "Récompense gagnée", `<div className="animate-stamp-pop">` sur "Tampon ajouté"
- Page `not-found.tsx` (déjà faite hier)
- OG meta sur `/c/[token]` (déjà fait hier)

### 3 nouveaux types de cartes (Cashback, Remise, Adhésion)
- `lib/constants.ts` : `CARD_TYPES.cashback/discount/membership` passés à `available: true`
- `step-settings.tsx` accepte un prop `cardType` et adapte labels/placeholders :
  - **Stamp** : nb tampons + récompense
  - **Cashback** : nb visites avant cashback + description ("5% cashback sur chaque achat")
  - **Discount** : pas de compteur, juste l'avantage permanent ("-10% sur tous vos achats")
  - **Membership** : pas de compteur, niveau d'adhésion ("Acces illimité + reductions partenaires")
- `card-preview.tsx` accepte `cardType` et change le rendu central :
  - Stamp/Cashback → grille de tampons
  - Discount → icône Percent géante
  - Membership → icône Crown géante
- `cards/new/page.tsx` et `cards/[id]/edit/edit-form.tsx` passent `cardType` aux 2 composants
- `card-preview-server.tsx` accepte aussi `card_type`

### Templates de cartes (14 presets)
- `lib/card-templates.ts` : Kebab, Boulangerie, Pizzeria, Café, Restaurant, Coiffeur, Institut beauté, Pressing, Fleuriste, Barbier, Épicerie (cashback), VIP Premium (membership), Remise (discount), "Repartir de zéro"
- Chaque template : type + nom + récompense + nb tampons + design (3 couleurs)
- `step-template.tsx` : grille 4 colonnes avec emoji + label + type
- Wizard `cards/new/page.tsx` étendu à **4 étapes** : Modèle → Type → Paramètres → Design
- Sélection d'un template pré-remplit tous les champs (l'utilisateur peut ensuite tout personnaliser)

### Page détail client + segments
- `clients/[id]/page.tsx` : avatar initial, infos contact (téléphone clickable, email mailto), KPIs (tampons total, récompenses utilisées, nb cartes), liste des cartes installées, historique 50 transactions avec icônes/couleurs par type
- `clients/page.tsx` refait avec :
  - 4 filtres pill : Tous / Actifs (scan ≤ 30 j) / Inactifs (>30 j) / Récompense dispo
  - Compteurs sur chaque pill
  - Recherche par nom/téléphone (`q=` query param)
  - Colonnes : Client (clickable vers détail), Téléphone, Cartes, Tampons, Récompenses, Dernier scan, Statut (Actif/Inactif badge)
- `clients-filter.tsx` : composant client avec `useTransition` pour les transitions douces

### PWA pour la page client
- `app/manifest.ts` : standalone, theme color #10b981
- `public/icon.svg` : logo gradient vert→jaune avec 6 cercles (tampons)
- `(public)/layout.tsx` : meta `appleWebApp` + viewport non zoomable

### Doc
- `docs/TODO-manual.md` créé : Apple Wallet (.pkpass + cert 99 USD/an), Google Wallet, Stripe billing, Resend, Twilio, déploiement Vercel + DNS

### Validation
- `npx tsc --noEmit` ✅
- `npm run build` ✅ — 24 routes générées + manifest

### Bugs corrigés
- `rangeToDates` était dans un fichier `"use client"`, importé par un server component → erreur runtime. Extrait dans `lib/range.ts`
- Middleware redirigeait `/` vers `/login` (empêchait la landing de s'afficher) → conditionné à `user` connecté

---

## 2026-04-16 — Combler les trous du roadmap MVP

### Audit
- État réel du repo : 75 % de la roadmap original déjà fait (auth, layout, wizard 3 étapes, install client, scan/redeem API, dashboard KPIs basiques)
- Trous bloquants identifiés : upload images, caméra, settings éditable, edit carte, invitations employés, stats/clients par carte

### Bugs schéma critiques corrigés
- Le code utilisait `cards.max_stamps` partout, mais la colonne réelle est `cards.stamp_count`. Cassait le scan en prod (PostgREST renvoyait erreur "column does not exist")
- Fix : tous les `SELECT` aliasés en `max_stamps:stamp_count` ou champs renommés en `stamp_count`
- Page settings lisait `email` et `website` qui n'existent pas dans la table `businesses` → champs supprimés

### Upload d'images Supabase Storage
- `api/upload/route.ts` : accepte PNG/JPG/WEBP/SVG, max 3 Mo, upload dans buckets `card-assets` ou `business-assets` avec path `{businessId}/{folder}/{timestamp}-{random}.{ext}` via service role
- `components/ui/image-upload.tsx` : composant drag & drop avec preview, bouton supprimer, état uploading
- Intégré dans `step-design.tsx` (logo + bannière de carte) et `settings-forms.tsx` (logo du commerce)

### Caméra QR scanner réelle
- `npm i html5-qrcode`
- `components/scanner/camera-scanner.tsx` : import dynamique de `html5-qrcode`, demande accès caméra `environment` (arrière), debounce 2 s pour éviter les doubles lectures, parser intelligent qui gère les QR contenant une URL ou juste le token
- Page `/scanner` : toggle Caméra ↔ Manuel, auto-validation au scan détecté

### Settings éditable
- `api/profile/route.ts` PATCH : prénom, nom, téléphone, avatar
- `api/business/route.ts` PATCH : nom, adresse, ville, code postal, téléphone, catégorie, logo
- `settings-forms.tsx` : 2 formulaires séparés (Profil + Commerce) avec messages success/error
- Page settings refaite : utilise les nouveaux composants + `InvitationsManager`

### Édition de carte
- `api/cards/[id]/route.ts` PATCH (modifs) + DELETE (archive, pas hard delete)
- `cards/[id]/edit/page.tsx` + `edit-form.tsx` : réutilise `StepSettings` + `StepDesign`, warning si carte active, bouton archiver

### Invitations employés
- `api/invitations/route.ts` : POST (créer invite avec token, expire 7 j) + DELETE (revoke)
- `api/invitations/[token]/accept/route.ts` : crée le compte via `auth.admin.createUser` avec role `employee`, met à jour le profil pour pointer vers le business de l'inviteur, supprime le business auto-créé
- `(dashboard)/settings/invitations-manager.tsx` : formulaire d'invitation + liste des invitations en attente avec bouton "Copier le lien" + liste des employés actifs
- `(auth)/invitation/[token]/page.tsx` + `accept-form.tsx` : page publique d'acceptation, crée le compte puis sign-in auto puis redirect `/scanner`

### Stats par carte + clients par carte
- `cards/[id]/stats/page.tsx` : 3 KPIs (installations, tampons distribués, récompenses utilisées) + chart 30 derniers jours via `ScansChart`
- `cards/[id]/clients/page.tsx` : tableau des instances de cette carte avec client, tampons, récompenses, dernier scan, statut
- Liens depuis `cards/[id]/page.tsx` (tabs)

### Polish + edge cases
- Protection double-scan dans `api/scan` : refuse si un `stamp_add` < 60 s sur la même `card_instance`
- OG meta tags sur `/c/[token]` via `generateMetadata` (image bannière + titre = nom carte)
- `app/not-found.tsx` : page 404 propre avec bouton retour accueil

### Validation
- `npx tsc --noEmit` ✅
- `npm run build` ✅ — 21 routes

---

## Comment lire ce journal

Chaque entrée date = ce qui a été livré ce jour-là. Si tu reviens dans 2 mois et que tu ne te souviens plus de ce qui marche déjà, lis-moi.
