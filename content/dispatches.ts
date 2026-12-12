import type { Localized } from "@/lib/i18n";

export type Dispatch = {
  slug: string;
  date: string; // ISO 8601
  tag: Localized<string>;
  title: Localized<string>;
  excerpt: Localized<string>;
  /** Search snippet, only where the excerpt runs past ~155 characters and
   *  Google would cut it mid-sentence. Falls back to `excerpt`. */
  description?: Partial<Localized<string>>;
  /** The tab and search-result title, only where the heading plus the
   *  layout's " · Jordan Turnaco" would run past the ~60 characters a result
   *  shows. Falls back to `title`; the heading itself never changes. */
  metaTitle?: Partial<Localized<string>>;
  readTime: string;
  body: Localized<string[]>; // paragraphs
};

export const dispatches: Dispatch[] = [
  {
    slug: "secretless-terraform-azure-oidc",
    date: "2026-06-18",
    tag: {
      en: "CLOUD · IAC · OIDC",
      fr: "CLOUD · IAC · OIDC",
    },
    title: {
      en: "Deleting the last static secret between GitHub and Azure",
      fr: "Supprimer le dernier secret statique entre GitHub et Azure",
    },
    metaTitle: {
      en: "Secretless Terraform on Azure with OIDC",
      fr: "Terraform sur Azure sans secret via OIDC",
    },
    excerpt: {
      en: "Replacing a service principal secret with Entra ID OIDC looks clean on paper. Proving it actually works means decoding a live JWT, deleting the old credential, and splitting your CI runners by privilege.",
      fr: "Remplacer un secret de service principal par la fédération OIDC vers Entra ID paraît simple sur le papier. Prouver que cela tient vraiment suppose de décoder un vrai JWT, de supprimer l'ancien secret et de séparer les runners CI par privilège.",
    },
    description: {
      en: "Replacing long-lived Azure service principal secrets with GitHub Actions OIDC, Entra-authenticated Terraform state, and split CI runners.",
      fr: "Remplacer les secrets Azure statiques par l'OIDC GitHub Actions vers Entra ID, un state Terraform authentifié Entra et des runners CI séparés.",
    },
    readTime: "6 min",
    body: {
      en: [
        "Most Terraform repositories still start with a static cloud credential pasted into GitHub Secrets. It gets the first apply green in ten minutes, then sits there for months with Contributor rights over a subscription. When I built Hardened Azure Infrastructure in Terraform 1.17, the rule was simple: zero long-lived secrets between GitHub and Azure, and zero storage account keys for the remote state. The state backend uses TLS 1.2 minimum, disabled public blob access, native locking, and use_azuread_auth so Entra ID authenticates every state read and write directly.",
        "Federating GitHub Actions to Entra ID via OIDC replaces the static client secret with a signed JWT valid for five minutes. Entra ID accepts the token only when its sub claim matches a federated credential character for character, one scoped to main and one scoped to pull requests. The snag is that subtle mismatches fail quietly if an old secret is still lying around in the workflow environment. Decoding a live token showed the exact format GitHub emits, including numeric owner and repository identifiers inside the claim. Deleting the old client secret outright was the only real test: once it was gone, a passing plan proved ARM_USE_OIDC was carrying the authentication instead of falling back.",
        "Removing the static secret still leaves the pipeline itself exposed if every job shares the same runner and the same permissions. I set top-level permissions to {} and pinned every third-party action by full commit SHA, then split the workflow across two runner tiers. Static checks (terraform fmt, validate, and a blocking Trivy config scan) execute on a disposable GitHub-hosted runner with no cloud access at all. Terraform plan and apply run on a dedicated self-hosted VPS runner running as a non-sudo user without access to the Docker socket, with fork pull requests excluded. That runner's static IP is the only address allowed through the Key Vault default-deny firewall.",
        "Small operational habits close the remaining gaps. Speculative plans update a single compliance comment on each pull request and are scrubbed from disk before the job exits. The manual destroy workflow passes user confirmation through an environment variable rather than interpolating it into a shell command. Just as important, the repository lists its accepted lab trade-offs plainly: access policies before full RBAC migration, a generated PostgreSQL password in encrypted state before Entra managed identity. Security engineering starts when you write down what is still exposed instead of pretending the first pipeline is finished.",
      ],
      fr: [
        "La plupart des dépôts Terraform démarrent encore avec un identifiant cloud statique collé dans GitHub Secrets. Le premier apply passe au vert en dix minutes, puis la clé reste là des mois avec des droits étendus sur l'abonnement. En construisant Hardened Azure Infrastructure sous Terraform 1.17, je me suis imposé deux règles : aucun secret longue durée entre GitHub et Azure, et aucune clé de compte de stockage pour le state distant. Le backend repose sur TLS 1.2 minimum, l'accès blob public désactivé, le verrouillage natif et use_azuread_auth afin qu'Entra ID authentifie chaque lecture et écriture du state.",
        "La fédération OIDC entre GitHub Actions et Entra ID remplace le secret client par un jeton JWT signé valable cinq minutes. Entra ID n'accepte ce jeton que si son champ sub correspond caractère par caractère à une identité fédérée, une pour main et une pour les pull requests. Le piège, c'est qu'un ancien secret oublié dans l'environnement peut masquer une mauvaise configuration. Décoder un jeton en conditions réelles a permis de vérifier la structure exacte émise par GitHub, y compris ses identifiants numériques dans le claim. Supprimer définitivement l'ancien secret client a servi de vraie preuve : une fois effacé, un plan réussi confirmait que ARM_USE_OIDC portait bien toute l'authentification.",
        "Supprimer le secret statique laisse pourtant le pipeline exposé si tous les jobs partagent le même runner et les mêmes droits. Le workflow part donc de permissions: {}, épingle chaque action tierce par SHA complet de commit et sépare l'exécution sur deux niveaux de runners. Les contrôles statiques (terraform fmt, validate et un scan Trivy config bloquant) tournent sur un runner GitHub jetable sans aucun accès cloud. Les jobs plan et apply tournent sur un runner VPS dédié (utilisateur sans sudo, sans socket Docker, PR issues de forks exclues) dont l'IP fixe est la seule autorisée par le pare-feu Deny par défaut du Key Vault.",
        "Les derniers angles morts se ferment par des réflexes d'exploitation très concrets. Les plans spéculatifs mettent à jour un unique tableau sur la pull request et sont effacés du disque en fin de job. Le workflow destroy passe la saisie de confirmation par variable d'environnement pour éviter toute injection shell. Enfin, le dépôt assume clairement ses arbitrages de lab : access policies avant migration RBAC, mot de passe PostgreSQL généré dans le state chiffré avant identité managée Entra. L'ingénierie sécurité commence au moment où l'on documente ce qui reste imparfait plutôt que de faire comme si le premier pipeline réglait tout.",
      ],
    },
  },
  {
    slug: "container-hardening-beyond-non-root",
    date: "2026-05-12",
    tag: {
      en: "DEVSECOPS · CONTAINERS",
      fr: "DEVSECOPS · CONTENEURS",
    },
    title: {
      en: "Hardening a container beyond USER non-root",
      fr: "Durcir un conteneur au-delà du simple USER non-root",
    },
    metaTitle: {
      en: "Container hardening beyond USER non-root",
      fr: "Durcir un conteneur au-delà du USER non-root",
    },
    excerpt: {
      en: "Adding a non-root user to a Dockerfile is step one, not a hardened runtime. Short-lived Vault credentials, digest-pinned Chainguard images, custom seccomp, and socket-level tests show where real isolation begins.",
      fr: "Ajouter un utilisateur non-root dans un Dockerfile est une première étape, pas une isolation complète. Secrets dynamiques Vault, image Chainguard épinglée par digest, seccomp sur mesure et tests au niveau socket montrent où commence vraiment le durcissement.",
    },
    description: {
      en: "Practical container hardening from Hardened Flask App: HashiCorp Vault dynamic PostgreSQL credentials, Chainguard SHA-256 digests, custom seccomp, and 5-job CI gating.",
      fr: "Durcissement concret issu de Hardened Flask App : secrets PostgreSQL dynamiques via Vault, digests Chainguard, seccomp custom et pipeline CI en 5 jobs.",
    },
    readTime: "6 min",
    body: {
      en: [
        "Most container hardening guides stop as soon as the Dockerfile switches away from root. That closes one obvious escalation path, while leaving static database passwords in environment variables, mutable image tags in builds, writable root filesystems, and full Linux capabilities intact. In Hardened Flask App, I deliberately kept the API down to two routes so every hour of work went into the controls wrapped around it. On every API request, the app asks HashiCorp Vault's Database secrets engine for a fresh PostgreSQL role with a one-hour default TTL and SELECT-only rights on a single table. Three consecutive curl requests open connections under three distinct database identities, and no static password exists anywhere in the repo, the image, or the environment.",
        "Runtime isolation stacks controls across both the image and the kernel boundary. The multi-stage Dockerfile builds from a Chainguard base pinned by SHA-256 digest instead of a floating tag, uses an allowlist .dockerignore, and runs as UID 65532. In Docker Compose, the container starts with a read-only root filesystem, a tmpfs mounted with noexec,nosuid,nodev, cap_drop: ALL, no-new-privileges, explicit cgroups bounds (256 MB RAM, 0.5 CPU, 50 PIDs), and a custom seccomp profile blocking syscalls such as ptrace, reboot, and init_module. Three Docker networks separate the flows so PostgreSQL and Vault sit on internal networks with no internet egress while the API binds strictly to 127.0.0.1.",
        "Automated checks keep those constraints from drifting over time. The GitHub Actions workflow runs five chained jobs under contents: read with every action pinned by commit SHA: Gitleaks over the full git history, Hadolint, Trivy config and filesystem scans, Ruff, Pytest, Semgrep SAST, a Docker build gated by Trivy library checks, full Compose integration verification, and an OWASP ZAP baseline DAST scan against the live stack. Whenever a CVE exception goes into .trivyignore, it carries a written justification and an expiry date so the pipeline blocks again when review time arrives.",
        "Testing the running stack caught defects that mocked unit tests completely hid. A duplicate Server header only showed up at the socket layer against a real Werkzeug server, and dedicated leak tests verify that stack traces stay in server logs without leaking a secret string into an HTTP response. As I ramp up on Kubernetes, the transfer is direct: readOnlyRootFilesystem, dropped capabilities, seccomp profiles, NetworkPolicies, and short-lived secrets are the exact same primitives moving from Compose onto a cluster.",
      ],
      fr: [
        "Beaucoup de guides de durcissement s'arrêtent dès que le Dockerfile quitte l'utilisateur root. Cela ferme un vecteur évident, mais laisse intactes les variables d'environnement pleines de mots de passe statiques, les tags d'image mutables, les systèmes de fichiers accessibles en écriture et les capacités Linux par défaut. Dans Hardened Flask App, j'ai volontairement réduit l'API à deux routes pour consacrer tout le travail à la chaîne qui l'encadre. À chaque requête, l'application demande au moteur Database de HashiCorp Vault un rôle PostgreSQL neuf, valable une heure par défaut et limité au seul droit SELECT sur une table. Trois appels curl consécutifs utilisent trois identités de base distinctes, sans aucun mot de passe statique dans le code, l'image ou l'environnement.",
        "L'isolation à l'exécution empile les verrous entre l'image et le noyau Linux. Le Dockerfile multi-stage s'appuie sur une image Chainguard épinglée par digest SHA-256 plutôt que par tag flottant, filtre le contexte avec un .dockerignore en liste blanche et tourne sous l'UID 65532. Côté Docker Compose, le conteneur démarre avec un système de fichiers racine en lecture seule, un tmpfs monté en noexec,nosuid,nodev, cap_drop: ALL, no-new-privileges, des limites cgroups (256 Mo de RAM, 0,5 CPU, 50 processus) et un profil seccomp personnalisé bloquant ptrace, reboot ou init_module. Trois réseaux Docker cloisonnent les flux : PostgreSQL et Vault restent sur des réseaux internal sans sortie Internet, tandis que l'API écoute uniquement sur 127.0.0.1.",
        "Des contrôles automatisés empêchent ensuite cette configuration de dériver. Le workflow GitHub Actions enchaîne cinq jobs sous contents: read avec toutes les actions épinglées par SHA de commit : Gitleaks sur tout l'historique git, Hadolint, Trivy config et filesystem, Ruff, Pytest, Semgrep SAST, build Docker filtré par Trivy sur les bibliothèques, test d'intégration complet via Compose puis scan DAST OWASP ZAP sur la stack démarrée. Chaque exception ajoutée dans .trivyignore comporte une justification et une date d'expiration pour forcer le pipeline à bloquer de nouveau à l'échéance.",
        "Tester le conteneur réellement démarré a mis au jour des comportements invisibles sur client mocké. Un doublon d'en-tête Server n'apparaissait qu'au niveau socket sur un vrai serveur Werkzeug, et des tests dédiés vérifient que les traces d'exception restent dans les journaux sans jamais fuiter dans la réponse HTTP. Dans ma montée en compétence actuelle sur Kubernetes, le passage est direct : readOnlyRootFilesystem, suppression des capacités, profils seccomp, NetworkPolicies et secrets éphémères sont exactement les mêmes briques qui passent de Compose au cluster.",
      ],
    },
  },
  {
    slug: "iso-27001-pmo-from-paper-to-controls",
    date: "2026-04-22",
    tag: {
      en: "PMO · ISO 27001",
      fr: "PMO · ISO 27001",
    },
    title: {
      en: "ISO 27001 PMO in the field: turning standards into real controls",
      fr: "PMO ISO 27001 sur le terrain : passer de la norme aux contrôles",
    },
    metaTitle: {
      en: "ISO 27001 PMO: from standards to real controls",
      fr: "PMO ISO 27001 : de la norme aux contrôles réels",
    },
    excerpt: {
      en: "Steering an ISO 27001 rollout across four logistics sites is less about writing policies than translating them: automated asset inventories, EBIOS RM workshops, JIRA CVSS triage, and walking the actual warehouse floor.",
      fr: "Piloter une implémentation ISO 27001 sur quatre sites logistiques consiste moins à empiler des politiques qu'à les traduire : registre d'actifs automatisé, ateliers EBIOS RM, arbitrage CVSS sous JIRA et visites réelles en entrepôt.",
    },
    description: {
      en: "Field notes from serving as ISO 27001 implementation PMO across 4 logistics sites: automated asset registry, EBIOS RM, JIRA CVSS triage, and physical audits.",
      fr: "Retour terrain en tant que PMO de l'implémentation ISO 27001 sur 4 sites logistiques : inventaire automatisé, EBIOS RM, triage CVSS sous JIRA et audits terrain.",
    },
    readTime: "6 min",
    body: {
      en: [
        "An ISO 27001 implementation plan looks tidy on a Gantt chart. Policies, risk analyses, statements of applicability, remediation milestones: every deliverable has an owner and a target quarter. Serving as PMO for the ISO 27001 rollout across four sites and more than 300 employees taught me quickly that none of those artefacts protect anything on their own. They only matter when they change a technical or operational decision in the first line. Most weeks, the job is translation between IT teams, business owners, and the standard: turning a clause into a requirement an operations manager can apply, and turning field evidence into something an auditor can verify.",
        "You cannot scope an ISMS or prioritize patches if you do not know what is running. Before refining governance slides, I built an automated application asset inventory with Microsoft Forms, SharePoint, and Power Automate to map exposed services across all four sites. That registry feeds directly into both the ISO 27001 scope and our EBIOS RM analyses. Running five EBIOS RM studies (up to 28 attack scenarios) proved how much depends on asking the right question in the room. Ask a site manager to list feared events and you get polite silence; ask what stops trucks from leaving the yard tomorrow morning and you get the exact supporting assets, dependencies, and attack paths worth treating.",
        "Vulnerability management in JIRA sits right at the junction between governance and engineering. A scanner flags a CVSS 9.8, the asset owner argues the host is unreachable from the internet, and the SLA clock is already ticking. Arbitrating by authority creates friction and workarounds. Arbitrating by context (actual network exposure, compensating controls, data sensitivity) gives IT teams a queue they respect. Some critical scores move to scheduled maintenance; some medium findings sitting on an exposed segment beside a sensitive database become the week's real priority. Tracking that reasoning inside JIRA produces a record you can defend both to engineers and to an auditor.",
        "The least glamorous part of the role is often the most revealing: physical verification audits on logistics sites. Walking an operational warehouse with an ISREG checklist shows where documentation drifts from reality: a badge reader propped open for summer ventilation, a visitor log left blank for weeks, a server closet doubling as overflow storage for shrink-wrap pallets. No cloud scanner reports any of that, yet it shapes the real security posture. Keeping an ISO 27001 programme honest requires bridging two worlds at once: structured tracking in JIRA and SharePoint, and regular trips onto the floor where the controls actually live.",
      ],
      fr: [
        "Un plan d'implémentation ISO 27001 paraît toujours ordonné sur un rétroplanning. PSSI, analyses de risques, déclaration d'applicabilité, jalons de remédiation : chaque livrable a un responsable et un trimestre cible. En tant que PMO du déploiement ISO 27001 sur quatre sites et plus de 300 collaborateurs, j'ai vite constaté qu'aucun de ces documents ne protège quoi que ce soit tout seul. Ils ne comptent que lorsqu'ils modifient une décision technique ou opérationnelle en première ligne. La plupart des semaines, le travail consiste à traduire entre équipes IT, métiers et référentiel : transformer une exigence en mesure applicable sur le terrain, puis ramener des preuves concrètes lisibles en audit.",
        "Impossible de cadrer un SMSI ou de prioriser des correctifs sans savoir ce qui tourne réellement. Avant d'affiner des politiques, j'ai donc monté un registre d'actifs applicatifs automatisé avec Microsoft Forms, SharePoint et Power Automate pour cartographier les services exposés sur les quatre sites. Cet inventaire alimente directement le périmètre ISO 27001 et nos analyses EBIOS RM. Mener cinq analyses EBIOS RM (jusqu'à 28 scénarios d'attaque) montre à quel point la qualité dépend des questions posées en atelier. Demandez à un chef de site ses événements redoutés : silence poli. Demandez-lui ce qui bloque le départ des camions demain matin : il vous décrit immédiatement les biens supports, les dépendances et les chemins d'attaque à traiter.",
        "La gestion des vulnérabilités sous JIRA se situe exactement à la charnière entre gouvernance et technique. Un scanner remonte un score CVSS de 9,8, le propriétaire de l'actif répond que la machine n'est pas joignable depuis Internet, et le compteur de SLA tourne déjà. Arbitrer par autorité produit surtout des contournements. Arbitrer par contexte (exposition réseau réelle, contrôles compensatoires, sensibilité des données) donne aux équipes IT une file de traitement crédible. Certaines criticités passent en maintenance planifiée ; certaines failles moyennes, posées sur le mauvais segment à côté d'une base sensible, deviennent la vraie urgence de la semaine. Documenter ce raisonnement dans JIRA laisse une trace défendable devant les ingénieurs comme devant un auditeur.",
        "La partie la moins spectaculaire reste souvent la plus instructive : les audits de vérification terrain sur sites logistiques (ISREG). Parcourir un entrepôt avec une grille de contrôle montre immédiatement où le papier décroche du réel : un lecteur de badge calé en position ouverte à cause de la chaleur, un registre visiteurs oublié depuis des semaines, un local serveur qui sert de réserve à film plastique. Aucun scanner ne remonte ces écarts, alors qu'ils font partie intégrante de la posture de sécurité. Tenir un programme ISO 27001 crédible impose de relier deux réalités : un pilotage propre dans JIRA et SharePoint, et des passages réguliers là où les contrôles s'appliquent vraiment.",
      ],
    },
  },
  {
    slug: "what-a-firewall-cert-actually-tests",
    date: "2026-03-28",
    tag: {
      en: "NETWORK · CSNA",
      fr: "RÉSEAU · CSNA",
    },
    title: {
      en: "What a firewall certification actually tests",
      fr: "Ce qu'une certification pare-feu teste vraiment",
    },
    metaTitle: {
      en: "What a firewall certification tests",
      fr: "Ce qu'une certification pare-feu teste",
    },
    excerpt: {
      en: "I passed the CSNA in March at 80%. The exam verified that I can configure a Stormshield appliance. It could not verify whether a firewall I run would still be trustworthy a year later.",
      fr: "J'ai obtenu la CSNA en mars avec 80 %. L'examen a vérifié que je sais configurer un boîtier Stormshield. Il ne pouvait pas vérifier si un pare-feu administré par mes soins resterait fiable un an plus tard.",
    },
    description: {
      en: "I passed the Stormshield CSNA in March at 80%. The exam checks appliance fluency, not rulebase lifecycle hygiene or reading deny logs as telemetry.",
      fr: "CSNA Stormshield obtenue en mars à 80 %. L'examen vérifie la maîtrise du boîtier, pas l'hygiène d'une base de règles sur un an ni l'exploitation des logs de refus.",
    },
    readTime: "5 min",
    body: {
      en: [
        "The CSNA is an honest exam about a specific thing: can you drive a Stormshield appliance? Objects, filter policies, NAT in both directions, IPsec tunnels, IPS profiles and their inspection levels. Preparing for it is genuinely useful: the SNS interface stops feeling like a wall of menus and becomes a machine whose defaults you understand and whose sharp edges you have already hit in a lab. I passed in March 2026 with 80%, and that technical baseline is real. Still, it is worth being exact about what was measured, because hiring processes routinely confuse appliance fluency with operational reliability.",
        "What a certification cannot test is lifecycle hygiene. A filter policy at minute zero reflects an intention; the same policy after a year of production turns into archaeology. Every rule inside it was urgent for someone on the day it shipped. The exam checks whether you can write the rule cleanly. Operations asks harder questions: who requested it, does it still have an owner, when does it expire, and would anyone notice if it were removed? Rule sprawl is an accumulation problem rather than a single configuration mistake, and no multiple-choice question captures twelve months of exceptions. A solid administrator treats the rulebase as debt to pay down, not an append-only list.",
        "The second untested habit is reading what the appliance reports back. A firewall sits at the sharpest boundary in the network: it sees every cross-zone flow, classifies it, and writes structured logs. Too many teams use it purely as a gate (packets stop or pass) and ship the sensor half into a syslog server nobody queries. Reviewing the IPS sections drove that point home: inspection profiles assume someone downstream is watching. Treating deny logs as telemetry, baselining normal traffic, and asking what shifted this week costs nothing at purchase time and catches lateral movement far earlier than a static rule review.",
        "That applies just as much to the certifications on my current roadmap, from AZ-104 and SC-500 to CKA. I would sit the CSNA again, and scoring 80% on a tool you thought you knew is a healthy check on overconfidence. A certificate proves you know the platform well enough not to improvise the fundamentals. Trustworthy infrastructure comes from change discipline, expiry dates on exceptions, versioned configuration, and logs that someone actually reads. An exam is a snapshot; running production is a time series.",
      ],
      fr: [
        "La CSNA est un examen honnête sur un périmètre précis : savez-vous piloter un boîtier Stormshield ? Les objets, les politiques de filtrage, le NAT dans les deux sens, les tunnels IPsec, les profils IPS et leurs niveaux d'inspection. La préparation est vraiment utile : l'interface SNS cesse d'être un mur de menus pour devenir un équipement dont on connaît les comportements par défaut et les pièges déjà rencontrés en lab. Je l'ai obtenue en mars 2026 avec 80 %, et ce socle technique est concret. Il vaut pourtant la peine de préciser ce qui a été évalué, car on confond souvent maîtrise d'un boîtier et fiabilité en exploitation.",
        "Ce qu'une certification ne teste pas, c'est le cycle de vie. Une politique de filtrage au jour zéro traduit une intention ; la même politique après un an de production devient une fouille archéologique. Chaque règle y a été urgente pour quelqu'un le jour de sa mise en ligne. L'examen vérifie que vous savez écrire la règle proprement. L'exploitation pose des questions plus dures : qui l'a demandée, a-t-elle encore un propriétaire, à quelle date expire-t-elle, et quelqu'un remarquerait-il sa suppression ? L'inflation des règles relève de l'accumulation plutôt que d'une erreur isolée, et aucun QCM ne capture douze mois d'exceptions. Un bon administrateur traite sa base de règles comme une dette à réduire, pas comme un fichier qu'on rallonge sans fin.",
        "La seconde habitude hors examen consiste à lire ce que le boîtier renvoie. Un pare-feu est placé sur la meilleure frontière du réseau : il voit chaque flux inter-zones, le classe déjà et produit des journaux structurés. Trop d'équipes ne l'utilisent que comme une barrière (le paquet passe ou tombe) et envoient ses journaux dans un syslog que personne n'interroge. En révisant les profils IPS, ce constat revenait sans cesse : une détection qui alerte dans le vide équivaut à une détection coupée. Traiter les logs de refus comme de la télémétrie, poser une référence et regarder ce qui a changé dans la semaine ne coûte rien en licence et repère vite les dérives.",
        "Le même principe vaut pour les certifications que je prépare maintenant, d'AZ-104 et SC-500 jusqu'au CKA. Je repasserais la CSNA sans hésiter, et obtenir 80 % sur un outil qu'on pensait maîtriser remet vite les idées en place. Un certificat prouve qu'on connaît la plateforme sans improviser les bases. Une infrastructure fiable vient d'ailleurs : discipline de changement, dates d'expiration sur les exceptions, configuration versionnée et journaux réellement lus. L'examen reste un instantané ; l'exploitation est une série temporelle.",
      ],
    },
  },
  {
    slug: "zero-trust-is-a-posture-not-a-product",
    date: "2026-02-14",
    tag: {
      en: "ARCHITECTURE · ZERO TRUST",
      fr: "ARCHITECTURE · ZERO TRUST",
    },
    title: {
      en: "Zero Trust is a posture, not a product",
      fr: "Le Zero Trust est une posture, pas un produit",
    },
    metaTitle: {
      fr: "Zero Trust : une posture, pas un produit",
    },
    excerpt: {
      en: "Buying a Zero Trust appliance changes nothing if implicit trust remains underneath. Real boundaries live in deny-by-default VLANs, PostgreSQL row-level security, and offline-signed agent commands.",
      fr: "Acheter un boîtier estampillé Zero Trust ne change rien si la confiance implicite reste en dessous. Les vraies frontières se jouent dans des VLANs en refus par défaut, la RLS PostgreSQL et des commandes signées hors ligne.",
    },
    description: {
      en: "Why Zero Trust cannot be purchased in a box: lessons from 11-VLAN deny-by-default segmentation, PostgreSQL RLS in CyberLearn, and offline Ed25519 signing in Hune.",
      fr: "Pourquoi le Zero Trust ne s'achète pas clé en main : enseignements tirés d'une segmentation 11 VLANs, de la RLS PostgreSQL dans CyberLearn et de la signature Ed25519 dans Hune.",
    },
    readTime: "7 min",
    body: {
      en: [
        "The phrase Zero Trust appears on brochures for firewalls, identity platforms, endpoint agents, and microsegmentation tools, each implying that buying the product moves an organisation into the state the words describe. In practice, Zero Trust is an architectural posture built through hard decisions about where verification happens and what fails closed when a component is compromised. No vendor invoice replaces knowing what you protect, who needs access to it, and which implicit trust paths would let an attacker pivot after a single stolen credential.",
        "Designing a Zero Trust migration for my final-year three-site supply-chain architecture dossier made that constraint concrete. You cannot redesign a running network by copying old legacy rules into a newer firewall. The dossier starts with asset classification and all five EBIOS RM workshops before naming a single tool. Only then come the eleven VLANs with a deny-by-default flow matrix built from zero, full-mesh AES-256-GCM IPSec tunnels between sites, a tiered 0/1/2 hybrid Active Directory with hardened admin workstations, a Teleport SSH bastion, and Wazuh XDR rules mapped to MITRE ATT&CK techniques. Every tool choice was weighed against sovereignty and budget, and where a US collaboration suite remained in the stack, the dossier documented the residual dependency and costed out its exit.",
        "The same principle shows up inside application architecture, where the network perimeter is already gone. On CyberLearn, I pushed authorisation down into PostgreSQL through Row-Level Security instead of relying only on API route checks. The reasoning is straightforward: if an application route has a bug or a query forgets a tenant filter, the database itself still enforces who can read or mutate each row and fails closed by default. On Hune, the RMM platform I specified against the Kaseya VSA scenario, even a compromised server cannot push arbitrary scripts to endpoints: the API signs the dispatch, while the script itself requires an offline Ed25519 signature held on a hardware key that never transits through the server, and agents open outbound-only mTLS gRPC streams with zero inbound ports exposed.",
        "Organisations that buy a Zero Trust label without doing this groundwork usually keep the implicit trust of their old estate while inheriting the complexity of a new control plane. Teams that actually practise the posture rarely announce it as finished. They maintain an accurate asset inventory, prune over-privileged identities, verify that database and network boundaries fail closed, and revisit the assumptions their trust model made six months ago. Zero Trust as a destination serves marketing decks; Zero Trust as engineering discipline lives in the defaults you refuse to relax.",
      ],
      fr: [
        "L'expression Zero Trust figure aujourd'hui sur les plaquettes de pare-feu, de plateformes d'identité, d'agents de terminaux et d'outils de microsegmentation, chacun laissant entendre que l'achat du produit rapproche l'organisation de l'état promis. En pratique, le Zero Trust est une posture d'architecture qui repose sur des arbitrages précis : où la vérification s'exécute, et quel verrou se referme en cas de compromission d'un composant. Aucune facture d'éditeur ne remplace le fait de savoir ce que l'on protège, qui doit y accéder et quels chemins de confiance implicite permettraient un pivot après un seul identifiant volé.",
        "Concevoir une migration Zero Trust dans mon dossier d'architecture de fin d'études, sur une activité logistique de trois sites, a rendu cette exigence très concrète. On ne refond pas un réseau en exploitation en recopiant les vieilles règles dans un boîtier neuf. Le travail part de la classification des actifs et des cinq ateliers EBIOS RM avant même de choisir un outil. Viennent ensuite les onze VLANs bâtis avec une matrice de flux en refus par défaut, les tunnels IPSec AES-256-GCM en maillage complet entre sites, un Active Directory hybride en tiering 0/1/2 avec postes d'administration durcis, un bastion SSH Teleport et des règles Wazuh XDR rattachées à MITRE ATT&CK. Chaque choix a été pesé face à la souveraineté et au budget, et la dépendance restante à une suite collaborative américaine est écrite noir sur blanc avec le coût de sa sortie.",
        "Le même raisonnement s'applique dans le code applicatif, là où le périmètre réseau ne protège plus rien. Sur CyberLearn, j'ai descendu l'autorisation dans PostgreSQL via la Row-Level Security au lieu de compter uniquement sur les routes d'API : si une route présente un bug ou qu'une requête oublie un filtre de tenant, la base applique quand même l'isolation ligne par ligne et se referme par défaut. Sur Hune, le RMM conçu face au scénario Kaseya VSA, même un serveur compromis ne peut pas pousser un script arbitraire sur le parc : l'API signe l'envoi, mais le script exige une signature Ed25519 hors ligne portée par une clé matérielle qui ne passe jamais par le serveur, et les agents n'ouvrent que des flux gRPC sortants en mTLS sans aucun port entrant.",
        "Les organisations qui achètent une étiquette Zero Trust sans faire ce travail de fond gardent généralement la confiance implicite de leur ancien SI tout en ajoutant la complexité d'un nouveau plan de contrôle. Celles qui appliquent vraiment la posture la présentent rarement comme terminée. Elles tiennent un inventaire d'actifs à jour, réduisent les privilèges accumulés, vérifient que leurs frontières réseau et base de données se referment en cas de doute et réinterrogent tous les six mois ce que leur modèle tenait pour acquis. Le Zero Trust comme ligne d'arrivée arrange les argumentaires commerciaux ; le Zero Trust comme discipline d'ingénierie vit dans les valeurs par défaut qu'on refuse de relâcher.",
      ],
    },
  },
];

// Adjacent dispatch helper for navigation.
export function getAdjacentDispatch(
  slug: string
): { prev: Dispatch | null; next: Dispatch | null } {
  const idx = dispatches.findIndex((d) => d.slug === slug);
  return {
    prev: idx > 0 ? dispatches[idx - 1] : null,
    next: idx < dispatches.length - 1 ? dispatches[idx + 1] : null,
  };
}
