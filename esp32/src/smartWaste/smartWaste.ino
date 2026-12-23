
#include <WiFi.h>
#include <PubSubClient.h>

// ==================================================
// 1. CONFIGURATION WIFI
// ==================================================

const char* ssid = "test";
const char* password = "12345678";

// ==================================================
// 2. CONFIGURATION MQTT
// =========================== =======================

const char* mqtt_server = "192.168.137.1";
const int mqtt_port = 1883;

// Topic de reception des mesures par le backend
const char* topic_telemetry ="swm-team13-demo-7f3a91c2/binA/measurement";

// Topic de statut de l'ESP32
const char* topic_status ="swm-team13-demo-7f3a91c2/binA/status";

// ==================================================
// 3. CONFIGURATION HC-SR04
// ==================================================

const int trigPin = 25;
const int echoPin = 26;

// ==================================================
// 4. CALIBRATION DE LA POUBELLE
// ==================================================

const float distances[] = {12.30, 7.20, 5.90, 2.39, 1.99};

const float fillPercentages[] = {0.0, 30.0, 50.0, 75.0, 90.0};

const int calibrationPoints = 5;

// ==================================================
// 5. OBJETS WIFI ET MQTT
// ==================================================

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastMeasurement = 0;
const unsigned long measurementInterval = 5000;

// ==================================================
// 6. CONNEXION WIFI
// ==================================================

void connectWiFi() {

  Serial.print("Connexion au WiFi");

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi connecte avec succes !");

  Serial.print("Adresse IP ESP32 : ");
  Serial.println(WiFi.localIP());
}

// ==================================================
// 7. MESURE DE LA DISTANCE
// ==================================================

float measureDistance() {

  // Envoi d'une impulsion ultrasonore
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);

  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);

  digitalWrite(trigPin, LOW);

  // Reception du signal Echo
  long duration = pulseIn(echoPin, HIGH, 30000);

  // Verification de la mesure
  if (duration == 0) {
    return -1;
  }

  // Conversion du temps en distance (cm)
  return duration * 0.0343 / 2.0;
}

// ==================================================
// 8. CALCUL DU TAUX DE REMPLISSAGE
// ==================================================

float calculateFillLevel(float distance) {

  // Poubelle vide
  if (distance >= distances[0]) {
    return 0.0;
  }

  // Interpolation entre les points de calibration
  for (int i = 0; i < calibrationPoints - 1; i++) {

    if (distance <= distances[i] &&
        distance >= distances[i + 1]) {

      float fillLevel =
        fillPercentages[i] +
        (distances[i] - distance) *
        (fillPercentages[i + 1] - fillPercentages[i]) /
        (distances[i] - distances[i + 1]);

      return constrain(fillLevel, 0.0, 100.0);
    }
  }

  // Estimation entre 90 % et 100 %
  float fillLevel =
    90.0 +
    (distances[4] - distance) *
    (10.0 / distances[4]);

  return constrain(fillLevel, 0.0, 100.0);
}

// ==================================================
// 9. CONNEXION MQTT
// ==================================================

void connectMQTT() {

  while (!client.connected()) {

    Serial.print("Connexion au broker MQTT...");

    // Configuration du Last Will and Testament
    if (client.connect(
      "ESP32_A",
      topic_status,
      1,
      true,
      "offline"
    )) {

      Serial.println("MQTT connecte avec succes !");

      // Publication de l'etat de connexion
      client.publish(topic_status, "online", true);

    } else {

      Serial.print("Echec MQTT, code : ");
      Serial.println(client.state());

      delay(3000);
    }
  }
}

// ==================================================
// 10. INITIALISATION
// ==================================================

void setup() {

  Serial.begin(115200);

  // Configuration des broches du capteur
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);

  // Connexion WiFi
  connectWiFi();

  // Configuration du broker MQTT
  client.setServer(mqtt_server, mqtt_port);

  // Connexion MQTT
  connectMQTT();
}

// ==================================================
// 11. BOUCLE PRINCIPALE
// ==================================================

void loop() {

  // Verification de la connexion WiFi
  if (WiFi.status() != WL_CONNECTED) {

    Serial.println("WiFi deconnecte, reconnexion...");

    WiFi.reconnect();

    delay(500);
    return;
  }

  // Verification de la connexion MQTT
  if (!client.connected()) {
    connectMQTT();
  }

  // Maintenir la connexion MQTT active
  client.loop();

  // Mesure toutes les 5 secondes
  if (millis() - lastMeasurement >= measurementInterval) {

    lastMeasurement = millis();

    // Mesurer la distance
    float distance = measureDistance();

    if (distance > 0) {

      // Calculer le taux de remplissage
      float fillLevel = calculateFillLevel(distance);

      // Afficher les resultats
      Serial.println("-------------------------");

      Serial.print("Distance : ");
      Serial.print(distance, 2);
      Serial.println(" cm");

      Serial.print("Remplissage : ");
      Serial.print(fillLevel, 2);
      Serial.println(" %");

      // Creer le message JSON
      String payload = "{";

      payload += "\"deviceId\":\"ESP32_A\",";
      payload += "\"source\":\"real\",";
      payload += "\"fillLevel\":" + String(fillLevel, 2) + ",";
      payload += "\"distance\":" + String(distance, 2);

      payload += "}";

      // Envoyer les donnees au backend via MQTT
      if (client.publish(topic_telemetry, payload.c_str())) {

        Serial.println("Mesure envoyee par MQTT :");
        Serial.println(payload);

      } else {

        Serial.println("Erreur de publication MQTT");
      }

    } else {

      Serial.println("Aucune mesure detectee !");
    }
  }
}
