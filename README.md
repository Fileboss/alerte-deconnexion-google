# Alerte déconnexion Google Workspace

Google Workspace n'a pas d'app de bureau : quand ta session expire (souvent à cause d'une durée de session imposée par l'admin), Gmail et Chat arrêtent silencieusement de te notifier, et tu ne t'en rends pas compte.

Ce userscript surveille ta session et te prévient **fort** dès qu'elle expire :

- 🔔 notification système, répétée toutes les 2 min tant que tu ne t'es pas reconnecté
- 🔊 3 bips
- ⚠️ le titre de l'onglet clignote « DÉCONNECTÉ »
- clic sur la notif → la page se recharge pour te reconnecter

## Installation

1. Installe l'extension [Violentmonkey](https://violentmonkey.github.io/) (Firefox, Zen, Chrome, Edge…).
2. Ouvre ce lien, Violentmonkey propose l'installation : **[installer le script](https://raw.githubusercontent.com/Fileboss/alerte-deconnexion-google/main/alerte-deconnexion-google.user.js)**
3. Garde un onglet Gmail ou Chat ouvert sur ton compte pro (épinglé, c'est l'idéal) et recharge-le.

Les mises à jour s'installent ensuite automatiquement.

**Astuce macOS :** Réglages Système → Notifications → ton navigateur → style **« Alertes »**, pour que la notif reste à l'écran tant que tu ne l'as pas fermée.

## Comment ça marche

Toutes les 3 min (et quand tu reviens sur l'onglet ou que la machine sort de veille), le script charge la page du compte de l'onglet (`/u/0/`, `/u/1/`…). Si Google redirige vers `accounts.google.com`, la session a expiré → alerte. Une erreur réseau (wifi coupé, veille) ne déclenche rien.

Aucune donnée ne quitte ton navigateur : le script ne parle qu'à `mail.google.com`, `chat.google.com` et `accounts.google.com`.

## Limites

- Il faut qu'un onglet Gmail ou Chat soit ouvert (et pas mis en veille par le navigateur).
- Certaines entreprises interdisent les extensions sur les postes pro.

## Licence

MIT
