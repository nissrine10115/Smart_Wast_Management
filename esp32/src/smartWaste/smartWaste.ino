
#include <WiFi.h>
#include <PubSubClient.h>
#include <time.h>

// ==================================================
// 1. CONFIGURATION
// ==================================================

// IMPORTANT : remplace par tes propres identifiants Wi-Fi
const char* ssid = "test";
const char* password = "12345678";

// false = capteur HC-SR04 réel
// true  = valeurs simulées
const bool USE_SIMULATION = false;

// Broker MQTT
const char* mqtt_server = "192.168.137.1";
const int mqtt_port = 1883;

// Topics actuels : compatibles avec le backend existant
const char* topic_telemetry =
  "swm-team13-demo-7f3a91c2/binA/measurement";

const char* topic_status =
  "swm-team13-demo-7f3a91c2/binA/status";

const char* topic_command =
  "swm-team13-demo-7f3a91c2/binA/command";

// ==================================================
// 2. BROCHES
// ==================================================

const int trigPin = 25;
const int echoPin = 26;
const int ledPin = 18;

// ==================================================
// 3. CALIBRATION
// ==================================================

const float distances[] = {12.30, 7.20, 5.90, 2.39, 1.99};
const float percentages[] = {0, 30, 50, 75, 90};

const int calibrationPoints = 5;

// ==================================================
// 4. OBJETS ET TEMPS
// ==================================================

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastMeasurement = 0;
unsigned long lastWiFiAttempt = 0;
unsigned long lastMQTTAttempt = 0;

const unsigned long measurementInterval = 5000;
const unsigned long reconnectInterval = 5000;

float simulatedLevel = 20;

// ==================================================
// 5. WIFI NON BLOQUANT
// ==================================================

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;

  if (millis() - lastWiFiAttempt >= reconnectInterval) {
    lastWiFiAttempt = millis();

    Serial.println("Tentative de connexion Wi-Fi...");
    WiFi.begin(ssid, password);
  }
}

// ==================================================
// 6. COMMANDES LED
// ==================================================

void callback(char* topic, byte* payload, unsigned int length) {
  if (String(topic) != topic_command) return;

  String message;

  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  Serial.print("Commande reçue : ");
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
// 7. MESURE HC-SR04
// ==================================================

float measureDistance() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);

  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 30000);

  if (duration == 0) return -1;

  return duration * 0.0343 / 2.0;
}

// ==================================================
// 8. CALCUL REMPLISSAGE
// ==================================================

float calculateFillLevel(float distance) {
  if (distance >= distances[0]) return 0;

  for (int i = 0; i < calibrationPoints - 1; i++) {
    if (distance <= distances[i] &&
        distance >= distances[i + 1]) {

      float level =
        percentages[i] +
        (distances[i] - distance) *
        (percentages[i + 1] - percentages[i]) /
        (distances[i] - distances[i + 1]);

      return constrain(level, 0.0, 100.0);
    }
  }

  return 90.0;
}

// ==================================================
// 9. SIMULATION
// ==================================================

float simulateFillLevel() {
  simulatedLevel += 5;

  if (simulatedLevel > 100) {
    simulatedLevel = 10;
  }

  return simulatedLevel;
}

// ==================================================
// 10. DATE ET HEURE
// ==================================================

void initializeTime() {
  configTime(0, 0, "pool.ntp.org", "time.google.com");
}

String getTimestamp() {
  time_t now = time(nullptr);

  if (now < 100000) {
    return "";
  }

  return String((unsigned long)now);
}

// ==================================================
// 11. CONNEXION MQTT NON BLOQUANTE
// ==================================================

void connectMQTT() {
  if (client.connected() || WiFi.status() != WL_CONNECTED) {
    return;
  }

  if (millis() - lastMQTTAttempt < reconnectInterval) {
    return;
  }

  lastMQTTAttempt = millis();

  Serial.println("Tentative de connexion MQTT...");

  if (client.connect(
    "ESP32_A",
    topic_status,
    1,
    true,
    "offline"
  )) {
    Serial.println("MQTT connecté !");

    client.publish(topic_status, "online", true);

    if (client.subscribe(topic_command)) {
      Serial.println("Abonnement aux commandes réussi !");
    }
  }
  else {
    Serial.print("Erreur MQTT : ");
    Serial.println(client.state());
  }
}

// ==================================================
// 12. ENVOI DES MESURES
// ==================================================

void sendMeasurement() {
  float distance = -1;
  float fillLevel = 0;

  if (USE_SIMULATION) {
    fillLevel = simulateFillLevel();
  }
  else {
    distance = measureDistance();

    if (distance <= 0) {
      Serial.println("Aucune mesure détectée !");
      return;
    }

    fillLevel = calculateFillLevel(distance);
  }

  String source = USE_SIMULATION ? "simulated" : "real";

  String payload = "{";
  payload += "\"deviceId\":\"ESP32_A\",";
  payload += "\"timestamp\":\"" + getTimestamp() + "\",";
  payload += "\"source\":\"" + source + "\",";
  payload += "\"fillLevel\":" + String(fillLevel, 2);

  if (!USE_SIMULATION) {
    payload += ",\"distance\":" + String(distance, 2);
  }

  payload += "}";

  Serial.println("-------------------------");
  Serial.println("Source : " + source);
  Serial.println("Remplissage : " + String(fillLevel) + "%");
  Serial.println(payload);

  if (client.connected()) {
    if (client.publish(topic_telemetry, payload.c_str())) {
      Serial.println("Mesure envoyée avec succès !");
    }
    else {
      Serial.println("Erreur publication MQTT !");
    }
  }
}

// ==================================================
// 13. INITIALISATION
// ==================================================

void setup() {
  Serial.begin(115200);

  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pinMode(ledPin, OUTPUT);

  digitalWrite(ledPin, LOW);

  WiFi.mode(WIFI_STA);
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);

  initializeTime();
  connectWiFi();

  Serial.println("Smart Waste Management démarré !");
}

// ==================================================
// 14. BOUCLE PRINCIPALE
// ==================================================

void loop() {
  connectWiFi();

  if (WiFi.status() == WL_CONNECTED) {
    connectMQTT();
  }

  if (client.connected()) {
    client.loop();
  }

  if (millis() - lastMeasurement >= measurementInterval) {
    lastMeasurement = millis();

    if (WiFi.status() == WL_CONNECTED && client.connected()) {
      sendMeasurement();
    }
  }
}
