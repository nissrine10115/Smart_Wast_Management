```cpp
#include <WiFi.h>
#include <PubSubClient.h>
#include <time.h>

// ==================================================
// 1. CONFIGURATION
// ==================================================

const char* ssid = "test";
const char* password = "12345678";

// false = capteur HC-SR04 réel
// true  = valeurs simulées
const bool USE_SIMULATION = false;

// Broker MQTT
const char* mqtt_server = "192.168.137.1";
const int mqtt_port = 1883;

// MQTT Topics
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

const int ledRed = 18;
const int ledOrange = 19;
const int ledGreen = 21;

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

    digitalWrite(ledRed, HIGH);
    digitalWrite(ledOrange, HIGH);
    digitalWrite(ledGreen, HIGH);

    Serial.println("TOUTES LES LEDS ALLUMEES");
  }
  else if (message.indexOf("LED_OFF") >= 0) {

    digitalWrite(ledRed, LOW);
    digitalWrite(ledOrange, LOW);
    digitalWrite(ledGreen, LOW);

    Serial.println("TOUTES LES LEDS ETEINTES");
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

  unsigned long duration = pulseIn(echoPin, HIGH, 40000);

  if (duration == 0) return -1;

  float distance = (duration * 0.0343) / 2.0;

  return distance;
}

// ==================================================
// 8. CALCUL DISTANCE MOYENNE
// ==================================================

float measureAverageDistance() {

  float totalDistance = 0;
  int validMeasurements = 0;

  for (int i = 0; i < 3; i++) {

    float distance = measureDistance();

    if (distance > 0) {

      totalDistance += distance;
      validMeasurements++;

      Serial.print("Mesure ");
      Serial.print(i + 1);
      Serial.print(" : ");
      Serial.print(distance, 2);
      Serial.println(" cm");
    }

    delay(100);
  }

  if (validMeasurements == 0) {
    return -1;
  }

  return totalDistance / validMeasurements;
}

// ==================================================
// 9. CALCUL REMPLISSAGE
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
// 10. CONTROLE LED SELON DISTANCE
// ==================================================

void updateLED(float distance) {

  if (distance > 4.0) {

    digitalWrite(ledGreen, HIGH);
    digitalWrite(ledOrange, LOW);
    digitalWrite(ledRed, LOW);

    Serial.println("LED VERTE - Niveau normal");
  }
  else if (distance > 2.0) {

    digitalWrite(ledGreen, LOW);
    digitalWrite(ledOrange, HIGH);
    digitalWrite(ledRed, LOW);

    Serial.println("LED ORANGE - Niveau moyen");
  }
  else {

    digitalWrite(ledGreen, LOW);
    digitalWrite(ledOrange, LOW);
    digitalWrite(ledRed, HIGH);

    Serial.println("LED ROUGE - Poubelle presque pleine");
  }
}

// ==================================================
// 11. SIMULATION
// ==================================================

float simulateFillLevel() {

  simulatedLevel += 5;

  if (simulatedLevel > 100) {
    simulatedLevel = 10;
  }

  return simulatedLevel;
}

// ==================================================
// 12. DATE ET HEURE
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
// 13. CONNEXION MQTT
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
// 14. ENVOI DES MESURES
// ==================================================

void sendMeasurement() {

  float distance = -1;
  float fillLevel = 0;

  if (USE_SIMULATION) {

    fillLevel = simulateFillLevel();
  }
  else {

    distance = measureAverageDistance();

    if (distance <= 0) {
      Serial.println("Aucune mesure détectée !");
      return;
    }

    fillLevel = calculateFillLevel(distance);

    updateLED(distance);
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

  if (!USE_SIMULATION) {
    Serial.print("Distance : ");
    Serial.print(distance, 2);
    Serial.println(" cm");
  }

  Serial.print("Remplissage : ");
  Serial.print(fillLevel, 2);
  Serial.println("%");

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
// 15. INITIALISATION
// ==================================================

void setup() {

  Serial.begin(115200);

  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);

  pinMode(ledRed, OUTPUT);
  pinMode(ledOrange, OUTPUT);
  pinMode(ledGreen, OUTPUT);

  digitalWrite(trigPin, LOW);

  digitalWrite(ledRed, LOW);
  digitalWrite(ledOrange, LOW);
  digitalWrite(ledGreen, LOW);

  WiFi.mode(WIFI_STA);

  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);

  initializeTime();
  connectWiFi();

  Serial.println("Smart Waste Management démarré !");
}

// ==================================================
// 16. BOUCLE PRINCIPALE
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
```