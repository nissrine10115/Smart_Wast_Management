
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <time.h>

// ==================================================
// 1. CONFIGURATION WIFI ET MQTT
// ==================================================

const char* ssid = "test";
const char* password = "12345678";

// false = capteur HC-SR04 réel
// true  = valeurs simulées
const bool USE_SIMULATION = false;

// Adresse IP du PC qui héberge Mosquitto
const char* mqtt_server = "192.168.137.1";
const int mqtt_port = 1883;

// MQTT Topics
const char* topic_telemetry =
  "kit-esp32/13/B/team2/telemetry";

const char* topic_status =
  "kit-esp32/13/B/team2/status";

const char* topic_command =
  "kit-esp32/13/B/team2/command";

// ==================================================
// 2. BROCHES
// ==================================================

const int trigPin = 25;
const int echoPin = 26;

const int ledRed = 18;
const int ledOrange = 19;
const int ledGreen = 21;

// ==================================================
// 3. CALIBRATION DE LA POUBELLE
// Hauteur réelle : 12.30 cm
// ==================================================

const float distances[] = {
  12.30, 7.20, 5.90, 2.39, 1.99, 0.50
};

const float percentages[] = {
  0, 30, 50, 75, 90, 100
};

const int calibrationPoints = 6;

// ==================================================
// 4. OBJETS ET VARIABLES
// ==================================================

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastMeasurement = 0;
unsigned long lastWiFiAttempt = 0;
unsigned long lastMQTTAttempt = 0;

const unsigned long measurementInterval = 5000;
const unsigned long reconnectInterval = 5000;

float simulatedLevel = 20;
float lastFillLevel = 0;

// false = automatique / true = manuel
bool manualLEDMode = false;

// ==================================================
// 5. CONNEXION WIFI NON BLOQUANTE
// ==================================================

void connectWiFi() {

  if (WiFi.status() == WL_CONNECTED) {
    return;
  }

  if (millis() - lastWiFiAttempt >= reconnectInterval) {

    lastWiFiAttempt = millis();

    Serial.println("Tentative de connexion Wi-Fi...");
    WiFi.begin(ssid, password);
  }
}

// ==================================================
// 6. CONTROLE DES LEDS VIA MQTT
// ==================================================

void callback(char* topic, byte* payload, unsigned int length) {

  if (String(topic) != topic_command) {
    return;
  }

  // تحويل الرسالة إلى String
  String message = "";

  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  message.trim();

  Serial.print("Message MQTT reçue : ");
  Serial.println(message);

  // Lire le JSON reçu
  JsonDocument doc;

  DeserializationError error = deserializeJson(doc, message);

  if (error) {
    Serial.println("Erreur lecture JSON !");
    return;
  }

  // Extraire la commande
  const char* command = doc["command"];

  if (command == nullptr) {
    Serial.println("Commande manquante !");
    return;
  }

  Serial.print("Commande reçue : ");
  Serial.println(command);

  // LED verte allumée manuellement
  if (strcmp(command, "LED_ON") == 0) {

    manualLEDMode = true;

    digitalWrite(ledGreen, HIGH);
    digitalWrite(ledOrange, LOW);
    digitalWrite(ledRed, LOW);

    Serial.println("LED VERTE ALLUMEE - MODE MANUEL");
  }

  // Toutes les LED éteintes manuellement
  else if (strcmp(command, "LED_OFF") == 0) {

    manualLEDMode = true;

    digitalWrite(ledGreen, LOW);
    digitalWrite(ledOrange, LOW);
    digitalWrite(ledRed, LOW);

    Serial.println("LED ETEINTES - MODE MANUEL");
  }

  // Retour au mode automatique
  else if (strcmp(command, "AUTO") == 0) {

    manualLEDMode = false;

    // Réappliquer immédiatement le dernier niveau mesuré
    updateLED(lastFillLevel);

    Serial.println("MODE AUTOMATIQUE ACTIVE");
  }

  else {

    Serial.println("Commande inconnue !");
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

  if (duration == 0) {
    return -1;
  }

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
// 9. CALCUL DU POURCENTAGE DE REMPLISSAGE
// ==================================================

float calculateFillLevel(float distance) {

  if (distance >= distances[0]) {
    return 0;
  }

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

  if (distance < distances[calibrationPoints - 1]) {
    return 100;
  }

  return 0;
}

// ==================================================
// 10. CONTROLE AUTOMATIQUE DES LEDS
// ==================================================

void updateLED(float fillLevel) {

  // Le mode manuel a la priorité
  if (manualLEDMode) {
    return;
  }

  // Moins de 60% : LED verte
  if (fillLevel < 60) {

    digitalWrite(ledGreen, HIGH);
    digitalWrite(ledOrange, LOW);
    digitalWrite(ledRed, LOW);

    Serial.println("LED VERTE - Niveau normal");
  }

  // De 60% à moins de 80% : LED orange
  else if (fillLevel < 80) {

    digitalWrite(ledGreen, LOW);
    digitalWrite(ledOrange, HIGH);
    digitalWrite(ledRed, LOW);

    Serial.println("LED ORANGE - Niveau moyen");
  }

  // 80% ou plus : LED rouge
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
// 13. CONNEXION MQTT + LAST WILL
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
// 14. ENVOI DES MESURES VERS LE BACKEND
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
  }

  // Sauvegarder la dernière mesure
  lastFillLevel = fillLevel;

  // Mise à jour LED en mode réel ET simulation
  updateLED(fillLevel);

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

  WiFi.begin(ssid, password);
  lastWiFiAttempt = millis();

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
