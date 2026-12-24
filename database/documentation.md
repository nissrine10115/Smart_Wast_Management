# Documentation technique de la base de données MongoDB

## 1. Introduction

Le projet Smart Waste Management utilise MongoDB avec Mongoose pour stocker et gérer les données des poubelles intelligentes.

MongoDB est une base de données NoSQL orientée documents. Elle permet de stocker des données sous forme de documents BSON organisés dans des collections.

## 2. Embedding vs Referencing

MongoDB propose deux approches pour organiser les relations entre les données.

### 2.1 Embedding

L'embedding consiste à intégrer un document à l'intérieur d'un autre document.

**Avantages :**
- Lecture rapide des données liées.
- Moins de requêtes entre collections.
- Structure adaptée aux données qui sont toujours utilisées ensemble.

**Inconvénients :**
- Répétition possible des informations.
- Documents plus volumineux.
- Mise à jour parfois plus complexe.

### 2.2 Referencing

Le referencing consiste à enregistrer l'identifiant d'un document pour faire référence à un autre document.

Dans notre projet, cette approche est utilisée avec les ObjectId et les références Mongoose.

Exemples :
- `Poubelle.zoneId` référence une zone.
- `Device.poubelleId` référence une poubelle.
- `Measurement.poubelleId` référence une poubelle.
- `Command.userId` référence un utilisateur.

**Avantages :**
- Réduction de la duplication.
- Données organisées dans plusieurs collections.
- Mise à jour indépendante des documents.

**Inconvénient :**
- Certaines opérations nécessitent plusieurs lectures ou l'utilisation de `populate()`.

### 2.3 Choix pour notre projet

Nous avons choisi principalement le referencing, car les poubelles, les mesures, les utilisateurs et les appareils sont des entités distinctes qui évoluent indépendamment.

## 3. Collections classiques vs Time Series

MongoDB propose les collections classiques et les collections Time Series.

### 3.1 Collections classiques

Elles permettent de stocker différents types de documents et conviennent aux utilisateurs, appareils, zones, alertes et commandes.

### 3.2 Collections Time Series

Elles sont optimisées pour les données chronologiques, comme les mesures de capteurs qui arrivent régulièrement.

Elles permettent notamment d'améliorer le stockage et les requêtes sur les données organisées dans le temps.

### 3.3 Choix pour notre projet

La collection `measurements` est actuellement définie comme une collection classique avec Mongoose.

Une collection Time Series pourrait être envisagée dans une évolution future pour améliorer la gestion d'un grand volume de mesures horodatées.

## 4. Index MongoDB

Un index permet d'accélérer la recherche des documents.

Les modèles actuels déclarent deux contraintes d'unicité :

| Collection | Champ | Index |
|---|---|---|
| users | email | Unique |
| devices | deviceId | Unique |

### 4.1 Index composés proposés

Pour améliorer les recherches historiques, les index composés suivants peuvent être envisagés :

**Sur measurements :**
- `poubelleId`
- `measuredAt`

Cet index faciliterait la recherche des mesures d'une poubelle pendant une période.

**Sur alerts :**
- `poubelleId`
- `createdAt`

Cet index faciliterait la recherche des alertes d'une poubelle par date.

Ces index sont des propositions d'optimisation et ne sont pas encore déclarés dans les modèles actuels.

## 5. Agrégation MongoDB

Le pipeline d'agrégation permet de traiter et analyser les données.

### 5.1 Opérateur $match

Il permet de filtrer les documents.

Exemple : sélectionner les mesures d'une poubelle.

```javascript
{
  $match: {
    poubelleId: ObjectId("IDENTIFIANT_POUBELLE")
  }
}
```

### 5.2 Opérateur $group

Il permet de regrouper les documents et de calculer des statistiques.

Exemple : calculer le taux moyen de remplissage.

```javascript
{
  $group: {
    _id: "$poubelleId",
    moyenne: { $avg: "$fillLevel" }
  }
}
```

### 5.3 Opérateur $bucket

Il permet de classer les mesures par intervalles.

Exemple : classer les taux de remplissage en trois catégories.

```javascript
{
  $bucket: {
    groupBy: "$fillLevel",
    boundaries: [0, 50, 80, 101],
    default: "Autre",
    output: {
      nombre: { $sum: 1 }
    }
  }
}
```

Les trois intervalles représentent :
- 0 à moins de 50 % : Normal.
- 50 à moins de 80 % : Moyen.
- 80 à 100 % : Critique.

## 6. TTL et conservation des données

Un index TTL (Time To Live) permet de supprimer automatiquement les documents après une durée définie.

Il pourrait être utilisé pour supprimer les anciennes mesures après une période de conservation déterminée.

Exemple théorique :

```javascript
db.measurements.createIndex(
  { measuredAt: 1 },
  { expireAfterSeconds: 31536000 }
);
```

Cette configuration correspond à une conservation d'environ un an.

**Important :** cet index TTL est un exemple de proposition. Il n'est pas actuellement déclaré dans les modèles du projet. Il faut définir la durée de conservation avec l'équipe avant de l'activer.

## 7. Conclusion

MongoDB permet de gérer les données du projet Smart Waste Management de manière flexible.

Le referencing facilite l'organisation des relations. Les index améliorent les recherches et les pipelines d'agrégation permettent de produire des statistiques utiles pour le suivi des poubelles intelligentes.