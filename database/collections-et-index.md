# Documentation des collections MongoDB

## 1. Présentation

Le projet Smart Waste Management utilise MongoDB comme système de gestion de base de données. Les données sont organisées en collections et manipulées à travers Mongoose.

La base de données contient huit collections principales.

## 2. Description des collections

### 2.1 Collection users

Stocke les informations des utilisateurs.

| Champ | Type | Description |
|---|---|---|
| fullName | String | Nom complet |
| email | String | Adresse e-mail |
| passwordHash | String | Mot de passe chiffré |
| role | String | ADMIN ou USER |

Contrainte : email unique.

### 2.2 Collection zones

Stocke les zones géographiques du système.

| Champ | Type | Description |
|---|---|---|
| name | String | Nom de la zone |
| description | String | Description |

### 2.3 Collection poubelles

Stocke les informations des poubelles connectées.

| Champ | Type | Description |
|---|---|---|
| name | String | Nom de la poubelle |
| type | String | PLASTIC, PAPER, ORGANIC ou GENERAL |
| state | String | ACTIVE, INACTIVE ou OFFLINE |
| threshold | Number | Seuil de remplissage |
| lastFillRate | Number | Dernier taux de remplissage |
| zoneId | ObjectId | Référence vers Zone |

### 2.4 Collection devices

Stocke les appareils ESP32 associés aux poubelles.

| Champ | Type | Description |
|---|---|---|
| deviceId | String | Identifiant de l'appareil |
| name | String | Nom de l'appareil |
| status | String | ONLINE ou OFFLINE |
| lastSeen | Date | Dernière activité |
| ledState | String | ON ou OFF |
| poubelleId | ObjectId | Référence vers Poubelle |

Contrainte : deviceId unique.

### 2.5 Collection measurements

Stocke les mesures de remplissage.

| Champ | Type | Description |
|---|---|---|
| poubelleId | ObjectId | Référence vers Poubelle |
| deviceId | ObjectId | Référence facultative vers Device |
| distance | Number | Distance mesurée |
| fillLevel | Number | Taux de remplissage entre 0 et 100 |
| source | String | real ou simulated |
| measuredAt | Date | Date de la mesure |

### 2.6 Collection alerts

Stocke les alertes générées par le système.

| Champ | Type | Description |
|---|---|---|
| poubelleId | ObjectId | Référence vers Poubelle |
| type | String | THRESHOLD_REACHED ou DEVICE_OFFLINE |
| fillLevel | Number | Niveau de remplissage |
| status | String | ACTIVE ou CLOSED |
| createdAt | Date | Date de création |
| closedAt | Date | Date de fermeture |

### 2.7 Collection commands

Stocke les commandes envoyées aux appareils.

| Champ | Type | Description |
|---|---|---|
| deviceId | ObjectId | Référence vers Device |
| userId | ObjectId | Référence vers User |
| type | String | LED_ON
