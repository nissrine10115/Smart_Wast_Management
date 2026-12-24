
#include <WiFi.h>
#include <PubSubClient.h>

// ==================================================
// 1. CONFIGURATION WIFI
// ==================================================

const char* ssid = "test";
const char* password = "12345678";

// ==================================================
// 2. CONFIGURATION MQTT
// ==================================================

const char* mqtt_server = "192.168.137.1";
const int mqtt_port = 1883;

const char* topic_telemetry =
  "swm-team13-demo-7f3a91c2/binA/measurement";

const char* topic_status =
  "swm-team13-demo-7f3a91c2/binA/status";

const char* topic_command =
  "swm-team13-demo-7f3a91c2/binA/command";

// ==================================================
// 3. CONFIGURATION HC-SR04 + LED
// ==================================================

const int trigPin = 25;
const int echoPin = 26;
const int ledPin = 18;

// ==================================================
// 4. CALIBRATION DE LA POUBELLE
// ==================================================

const float distances[] = {
  12.30, 7.20, 5.90, 2.39, 1.99
};

const float fillPercentages[] = {
  0.0, 30.0, 50.0, 75.0, 90.0
};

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
// 7. RECEPTION DES COMMANDES LED VIA MQTT
// ==================================================

void callback(char* topic, byte* payload, unsigned int length) {

  String message = "";

  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  Serial.print("Commande recue : ");
  Serial.println(message);

  if (message.indexOf("LED_ON") >= 0) {

    digitalWrite(ledPin, HIGH);

    Serial.println("LED ALLUMEE");

  }

  else if (message.indexOf("LED_OFF") >= 0) {

    digitalWrite(ledPin, LOW);

    Serial.println("LED ETEINTE");

  }
}

// ==================================================
// 8. MESURE DE LA DISTANCE
// ==================================================

float measureDistance() {

  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);

  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);

  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 30000);

  if (duration == 0) {
    return -1;
  }

  return duration * 0.0343 / 2.0;
}

// ==================================================
// 9. CALCUL DU TAUX DE REMPLISSAGE
// ==================================================

float calculateFillLevel(float distance) {

  if (distance >= distances[0]) {
    return 0.0;
  }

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

  float fillLevel =
    90.0 +
    (distances[4] - distance) *
    (10.0 / distances[4]);

  return constrain(fillLevel, 0.0, 100.0);
}

// ==================================================
// 10. CONNEXION MQTT
// ==================================================

void connectMQTT() {

  while (!client.connected()) {

    Serial.print("Connexion au broker MQTT...");

    if (client.connect(
      "ESP32_A",
      topic_status,
      1,
      true,
      "offline"
    )) {

      Serial.println("MQTT connecte avec succes !");

      client.publish(topic_status, "online", true);

      // Souscription au topic des commandes LED
      if (client.subscribe(topic_command)) {
        Serial.println("Abonne au topic des commandes LED !");
      } else {
        Serial.println("Erreur abonnement topic LED !");
      }

    } else {

      Serial.print("Echec MQTT, code : ");
      Serial.println(client.state());

      delay(3000);
    }
  }
}

// ==================================================
// 11. INITIALISATION
// ==================================================

void setup() {

  Serial.begin(115200);

  // Configuration des broches
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);

  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, LOW);

  // Connexion WiFi
  connectWiFi();

  // Configuration MQTT
  client.setServer(mqtt_server, mqtt_port);

  // Activation de la reception des commandes
  client.setCallback(callback);

  // Connexion MQTT
  connectMQTT();
}

// ==================================================
// 12. BOUCLE PRINCIPALE
// ==================================================

void loop() {

  // Verification WiFi
  if (WiFi.status() != WL_CONNECTED) {

    Serial.println("WiFi deconnecte, reconnexion...");

    WiFi.reconnect();

    delay(500);
    return;
  }

  // Verification MQTT
  if (!client.connected()) {
    connectMQTT();
  }

  // Reception des commandes MQTT
  client.loop();

  // Mesure toutes les 5 secondes
  if (millis() - lastMeasurement >= measurementInterval) {

    lastMeasurement = millis();

    float distance = measureDistance();

    if (distance > 0) {

      float fillLevel = calculateFillLevel(distance);

      Serial.println("-------------------------");

      Serial.print("Distance : ");
      Serial.print(distance, 2);
      Serial.println(" cm");

      Serial.print("Remplissage : ");
      Serial.print(fillLevel, 2);
      Serial.println(" %");

      // Creation JSON
      String payload = "{";

      payload += "\"deviceId\":\"ESP32_A\",";
      payload += "\"source\":\"real\",";
      payload += "\"fillLevel\":" + String(fillLevel, 2) + ",";
      payload += "\"distance\":" + String(distance, 2);

      payload += "}";

      // Envoi des mesures au backend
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
