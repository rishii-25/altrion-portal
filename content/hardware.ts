// Parts and wiring for every project that uses a microcontroller or a circuit simulator.
// One standard pin map per project, used by the project page, the AI tutor and the reviewer,
// so students, tutor and mentors all talk about the same pins.

export type WireRow = { from: string; to: string; note?: string };
export type HardwareKit = {
  board: string;
  sim: { name: 'Wokwi' | 'Tinkercad' | 'LTspice'; url: string; start: string[] };
  /** Heading for the connection tables (default: pins). */
  connect?: string;
  parts: { part: string; sim: string; qty: number; note?: string }[];
  wiring: { group: string; rows: WireRow[] }[];
  tips: string[];
  /** What to do instead of hardware-only tasks when simulating (shown on the week, accepted by reviewers). */
  simNotes?: Partial<Record<0 | 1 | 2 | 3, string>>;
  /** Wiring questions students can send to the tutor with one tap. */
  ask?: string[];
};

const WOKWI_ESP32 = {
  name: 'Wokwi' as const,
  url: 'https://wokwi.com/projects/new/esp32',
  start: [
    'Open the link below (sign in to save). It starts a new ESP32 project with sketch.ino and diagram.json.',
    'Click the blue + (Add part) above the board and search the part names in the table.',
    'Drag from a pin to another pin to make a wire. Hover over any pin to see its name.',
    'Press ▶ to run. Read the Serial Monitor at the bottom. Save, then copy the project link into your README.',
  ],
};
const WOKWI_UNO = {
  name: 'Wokwi' as const,
  url: 'https://wokwi.com',
  start: [
    'Open wokwi.com, sign in, and start a new Arduino Uno project.',
    'Click the blue + (Add part) above the board and search the part names in the table.',
    'Drag from a pin to another pin to make a wire. Hover over any pin to see its name.',
    'Press ▶ to run and use the Serial Monitor. Save, then copy the project link into your README.',
  ],
};
const TINKERCAD = {
  name: 'Tinkercad' as const,
  url: 'https://www.tinkercad.com/circuits',
  start: [
    'Open tinkercad.com/circuits → Create → Circuit.',
    'In the Components panel (right), switch the dropdown to “All” and search the part names in the table.',
    'Click a pin, then another pin, to draw a wire. Hover over a pin to see its name. Use the breadboard for shared 5V/GND rails.',
    'Code → Text to write your sketch, then Start Simulation. Share the link in your README.',
  ],
};

const WIFI_TIP = 'Wokwi Wi-Fi: connect to SSID "Wokwi-GUEST" with an empty password. Outgoing internet (MQTT brokers, HTTP to cloud services) works for free; its traffic is monitored, so never send real passwords.';
const ESP32_PINS_TIP = 'ESP32: don’t use GPIO 6–11 (internal flash). GPIO 34–39 are input-only. With Wi-Fi on, analog reads only work on ADC1 pins (GPIO 32–39).';
const GROUND_TIP = 'Every part must share GND with the board. Most “it reads nonsense” problems are a missing ground or a wire on the wrong pin.';

export const HARDWARE: Record<string, HardwareKit> = {
  // ---------------- Embedded ----------------
  'emb-temp-logger': {
    board: 'ESP32 DevKit',
    sim: WOKWI_ESP32,
    parts: [
      { part: 'ESP32 DevKit', sim: 'ESP32 (already on the canvas)', qty: 1 },
      { part: 'DHT22 temperature and humidity sensor', sim: 'DHT22', qty: 1, note: 'BME280 isn’t in Wokwi; use the DHT22 in simulation.' },
      { part: '10 kΩ resistor', sim: 'Resistor', qty: 1, note: 'Pull-up for a bare DHT22 on real hardware. Wokwi and most 3-pin modules don’t need it.' },
    ],
    wiring: [
      {
        group: 'DHT22 → ESP32',
        rows: [
          { from: 'DHT22 VCC', to: '3V3' },
          { from: 'DHT22 SDA (data)', to: 'GPIO 15 (D15)', note: '10 kΩ from data to 3V3 on real hardware' },
          { from: 'DHT22 GND', to: 'GND' },
          { from: 'DHT22 NC', to: 'not connected' },
        ],
      },
    ],
    tips: [
      'Read the DHT22 at most once every 2 seconds, or you get NaN.',
      'Add the “DHT sensor library” (Adafruit) in Wokwi’s Library Manager tab.',
      WIFI_TIP,
      ESP32_PINS_TIP,
    ],
    simNotes: {
      2: 'Wokwi can’t open a web page served by the simulated ESP32 on the free plan. In simulation, send your readings to a free ThingSpeak channel over HTTP (at most every 15–20 s) and show its live chart; use the channel’s JSON feed as your “JSON endpoint”. With a real ESP32, serve the page from the board as written.',
      3: 'In Wokwi you can’t measure current. Show deep sleep working (a wake-up counter kept in RTC memory and timestamps in the Serial Monitor) and estimate battery life from the datasheet currents in your README.',
    },
    ask: ['My DHT22 prints NaN. Check my wiring and code against the standard pin map.', 'How do I send readings to ThingSpeak from Wokwi?'],
  },

  'emb-led-matrix': {
    board: 'Arduino Uno',
    sim: WOKWI_UNO,
    parts: [
      { part: 'Arduino Uno', sim: 'Arduino Uno', qty: 1 },
      { part: 'MAX7219 8×8 LED matrix module', sim: 'MAX7219 LED Dot Matrix', qty: 1, note: 'Add more later to chain them.' },
    ],
    wiring: [
      {
        group: 'MAX7219 (input side) → Uno',
        rows: [
          { from: 'VCC', to: '5V' },
          { from: 'GND', to: 'GND' },
          { from: 'DIN', to: 'D11 (MOSI)' },
          { from: 'CS', to: 'D10' },
          { from: 'CLK', to: 'D13 (SCK)' },
        ],
      },
      {
        group: 'Chaining (Week 4)',
        rows: [
          { from: 'Module 1 DOUT', to: 'Module 2 DIN' },
          { from: 'Module 2 CS, CLK, VCC, GND', to: 'Same pins as module 1 (shared)' },
        ],
      },
    ],
    tips: [
      'After power-up the MAX7219 is in shutdown mode: write 1 to the Shutdown register (0x0C) and set Scan Limit (0x0B) to 7 before anything shows.',
      'Send 16 bits per module, register address first, most significant bit first.',
      'You can bit-bang DIN/CLK on any pins, but D11/D13 let you use hardware SPI too.',
      GROUND_TIP,
    ],
    ask: ['My matrix stays dark. What registers do I need to set first?', 'How do I chain a second MAX7219 module?'],
  },

  'emb-iot-mqtt': {
    board: 'ESP32 DevKit',
    sim: WOKWI_ESP32,
    parts: [
      { part: 'ESP32 DevKit', sim: 'ESP32 (already on the canvas)', qty: 1 },
      { part: 'DHT22 sensor', sim: 'DHT22', qty: 1 },
      { part: 'LED (the remote-controlled one)', sim: 'LED', qty: 1 },
      { part: '220 Ω resistor', sim: 'Resistor (set to 220 Ω)', qty: 1 },
    ],
    wiring: [
      {
        group: 'DHT22 → ESP32',
        rows: [
          { from: 'DHT22 VCC', to: '3V3' },
          { from: 'DHT22 SDA (data)', to: 'GPIO 15 (D15)' },
          { from: 'DHT22 GND', to: 'GND' },
        ],
      },
      {
        group: 'LED → ESP32',
        rows: [
          { from: 'GPIO 2 (D2)', to: '220 Ω resistor → LED anode (long leg, A)' },
          { from: 'LED cathode (short leg, C)', to: 'GND' },
        ],
      },
    ],
    tips: [
      WIFI_TIP,
      'Free public brokers for testing: test.mosquitto.org or broker.hivemq.com on port 1883. Add “PubSubClient” in the Library Manager.',
      'Use a unique topic such as altrion/<your-github-name>/temp so others on the public broker don’t mix with yours.',
      'Call client.loop() often and never use long delay(), or the connection drops.',
    ],
    simNotes: {
      3: 'For the private broker, a free HiveMQ Cloud cluster works from Wokwi (TLS on port 8883). Create a throwaway username and password for it and keep them out of your public repo.',
    },
    ask: ['My ESP32 won’t connect to the MQTT broker in Wokwi. What should I check?', 'How should I structure my MQTT topics for data and commands?'],
  },

  'emb-smart-lock': {
    board: 'Arduino Uno',
    sim: WOKWI_UNO,
    parts: [
      { part: 'Arduino Uno', sim: 'Arduino Uno', qty: 1 },
      { part: '4×4 membrane keypad', sim: 'Keypad (4x4)', qty: 1 },
      { part: '16×2 LCD with I2C backpack', sim: 'LCD 1602 (set “pins” to I2C)', qty: 1, note: 'I2C address is usually 0x27.' },
      { part: 'SG90 servo (the latch)', sim: 'Servo', qty: 1 },
      { part: 'Buzzer', sim: 'Buzzer', qty: 1 },
    ],
    wiring: [
      {
        group: 'Keypad → Uno',
        rows: [
          { from: 'R1, R2, R3, R4', to: 'D9, D8, D7, D6' },
          { from: 'C1, C2, C3, C4', to: 'D5, D4, D3, D2' },
        ],
      },
      {
        group: 'I2C LCD → Uno',
        rows: [
          { from: 'VCC', to: '5V' },
          { from: 'GND', to: 'GND' },
          { from: 'SDA', to: 'A4' },
          { from: 'SCL', to: 'A5' },
        ],
      },
      {
        group: 'Servo and buzzer → Uno',
        rows: [
          { from: 'Servo PWM (orange)', to: 'D10' },
          { from: 'Servo V+ (red)', to: '5V' },
          { from: 'Servo GND (brown)', to: 'GND' },
          { from: 'Buzzer +', to: 'D12' },
          { from: 'Buzzer −', to: 'GND' },
        ],
      },
    ],
    tips: [
      'Libraries: “Keypad”, “LiquidCrystal I2C” and “Servo”. With these pins: rowPins = {9, 8, 7, 6}, colPins = {5, 4, 3, 2}.',
      'The Servo library uses Timer1, so PWM on D9/D10 is taken; the keypad and buzzer only need digital pins, which is why they’re fine.',
      'On a real board, power the servo from a separate 5V supply if it jitters or the board resets (keep GND common).',
      GROUND_TIP,
    ],
    simNotes: {
      2: 'If the simulator clears EEPROM when you stop and restart, show persistence by pressing the board’s reset button during a run (the PIN must survive it) and explain this in your README.',
    },
    ask: ['My keypad prints the wrong keys. Check my row and column pins.', 'My LCD shows nothing. What should I check?'],
  },

  'emb-freertos-hub': {
    board: 'ESP32 DevKit',
    sim: WOKWI_ESP32,
    parts: [
      { part: 'ESP32 DevKit', sim: 'ESP32 (already on the canvas)', qty: 1 },
      { part: 'MPU6050 (I2C)', sim: 'MPU6050', qty: 1, note: 'BME280 isn’t in Wokwi; MPU6050 or BMP180 are.' },
      { part: 'Pushbutton (interrupt input)', sim: 'Pushbutton', qty: 1 },
      { part: 'LED (heartbeat)', sim: 'LED', qty: 1 },
      { part: '220 Ω resistor', sim: 'Resistor (220 Ω)', qty: 1 },
    ],
    wiring: [
      {
        group: 'MPU6050 → ESP32 (I2C)',
        rows: [
          { from: 'VCC', to: '3V3' },
          { from: 'GND', to: 'GND' },
          { from: 'SDA', to: 'GPIO 21' },
          { from: 'SCL', to: 'GPIO 22' },
        ],
      },
      {
        group: 'Button and LED → ESP32',
        rows: [
          { from: 'Button one side', to: 'GPIO 4', note: 'pinMode INPUT_PULLUP, interrupt on FALLING' },
          { from: 'Button other side', to: 'GND' },
          { from: 'GPIO 2', to: '220 Ω → LED anode' },
          { from: 'LED cathode', to: 'GND' },
        ],
      },
    ],
    tips: [
      'GPIO 21/22 are the ESP32’s default I2C pins (Wire.begin() uses them).',
      'Keep the button ISR tiny: give a semaphore (xSemaphoreGiveFromISR) and do the work in a task.',
      WIFI_TIP,
      ESP32_PINS_TIP,
    ],
    ask: ['Which tasks, priorities and stack sizes should I start with?', 'My button interrupt fires many times per press. How do I debounce it with FreeRTOS?'],
  },

  'emb-stm32-baremetal': {
    board: 'STM32F103C8 “Blue Pill” (or Nucleo-F103RB)',
    sim: {
      name: 'Wokwi',
      url: 'https://wokwi.com',
      start: [
        'Wokwi supports the STM32F103C8 Blue Pill: start a new project and choose the Blue Pill board.',
        'You can write register-level code (RCC, GPIO, SysTick) inside the sketch. Weeks 1–2 work well there.',
        'For the I2C week, Wokwi’s MPU6050 can be wired the same way; if the simulation behaves oddly, use Renode or real hardware.',
      ],
    },
    parts: [
      { part: 'STM32 Blue Pill + ST-Link V2 programmer', sim: 'STM32 Blue Pill', qty: 1 },
      { part: 'USB-UART adapter (3.3V)', sim: 'Serial Monitor in the simulator', qty: 1 },
      { part: 'MPU6050 (or BMP280) I2C sensor', sim: 'MPU6050', qty: 1 },
      { part: 'Pushbutton', sim: 'Pushbutton', qty: 1 },
    ],
    wiring: [
      {
        group: 'LED and button (Blue Pill)',
        rows: [
          { from: 'On-board LED', to: 'PC13', note: 'active-low: write 0 to turn it on' },
          { from: 'Button one side', to: 'PA0', note: 'input with pull-up (CNF=10, ODR bit = 1)' },
          { from: 'Button other side', to: 'GND' },
        ],
      },
      {
        group: 'USART1 → USB-UART adapter',
        rows: [
          { from: 'PA9 (TX)', to: 'Adapter RX' },
          { from: 'PA10 (RX)', to: 'Adapter TX' },
          { from: 'GND', to: 'Adapter GND' },
        ],
      },
      {
        group: 'I2C1 → MPU6050',
        rows: [
          { from: 'PB6 (SCL)', to: 'SCL', note: '4.7 kΩ pull-ups to 3.3V if your module has none' },
          { from: 'PB7 (SDA)', to: 'SDA' },
          { from: '3.3V', to: 'VCC' },
          { from: 'GND', to: 'GND' },
        ],
      },
      {
        group: 'ST-Link → Blue Pill (programming)',
        rows: [
          { from: 'SWDIO', to: 'DIO' },
          { from: 'SWCLK', to: 'CLK' },
          { from: '3.3V', to: '3.3' },
          { from: 'GND', to: 'GND' },
        ],
      },
    ],
    tips: [
      'Nucleo-F103RB instead? LED LD2 = PA5, button B1 = PC13 (active-low), and USART2 (PA2/PA3) already goes to your PC over the ST-Link USB, so no adapter is needed.',
      'Always enable the peripheral clock in RCC before touching its registers, and use read-modify-write so you don’t clear other bits.',
      'TX goes to RX and RX goes to TX. Crossing them wrong is the most common UART mistake.',
    ],
    ask: ['Which RCC and GPIO registers do I need to blink PC13?', 'How do I calculate the USART BRR value for 9600 baud?'],
  },

  // ---------------- Robotics (circuit simulation) ----------------
  'rob-line-follower': {
    board: 'Arduino Uno',
    sim: TINKERCAD,
    parts: [
      { part: 'Arduino Uno', sim: 'Arduino Uno R3', qty: 1 },
      { part: 'L293D motor driver (or L298N / TB6612 on a real robot)', sim: 'H-bridge Motor Driver (L293D)', qty: 1 },
      { part: 'Geared DC motors', sim: 'Hobby Gearmotor (or DC Motor)', qty: 2 },
      { part: 'IR line sensors ×3 (TCRT5000 modules)', sim: 'Photoresistor + 10 kΩ resistor (stand-in)', qty: 3, note: 'Tinkercad has no IR line sensor. In the simulation, click a photoresistor and drag its light slider: bright = white floor, dark = black line.' },
      { part: 'Battery for the motors', sim: '9V Battery', qty: 1 },
      { part: 'Start button and status LED', sim: 'Pushbutton, LED, 220 Ω resistor', qty: 1 },
    ],
    wiring: [
      {
        group: 'L293D → Uno and motors',
        rows: [
          { from: 'Pin 1 (Enable 1,2)', to: 'D5 (PWM, left speed)' },
          { from: 'Pin 2 (Input 1)', to: 'D7' },
          { from: 'Pin 7 (Input 2)', to: 'D8' },
          { from: 'Pins 3 and 6 (Outputs 1, 2)', to: 'Left motor terminals' },
          { from: 'Pin 9 (Enable 3,4)', to: 'D6 (PWM, right speed)' },
          { from: 'Pin 10 (Input 3)', to: 'D11' },
          { from: 'Pin 15 (Input 4)', to: 'D12' },
          { from: 'Pins 11 and 14 (Outputs 3, 4)', to: 'Right motor terminals' },
          { from: 'Pin 16 (VCC1, logic)', to: '5V' },
          { from: 'Pin 8 (VCC2, motors)', to: 'Battery +' },
          { from: 'Pins 4, 5, 12, 13 (GND)', to: 'GND and Battery − (common ground)' },
        ],
      },
      {
        group: 'Sensors → Uno (each photoresistor is a voltage divider)',
        rows: [
          { from: 'Photoresistor one leg', to: '5V' },
          { from: 'Photoresistor other leg', to: 'A0 (left) / A1 (centre) / A2 (right)' },
          { from: 'Same A pin', to: '10 kΩ resistor → GND' },
          { from: 'Real robot: TCRT5000 module VCC, GND, A0', to: '5V, GND, A0 / A1 / A2' },
        ],
      },
      {
        group: 'Button and LED → Uno',
        rows: [
          { from: 'Start button', to: 'D2 and GND (INPUT_PULLUP)' },
          { from: 'D13', to: '220 Ω → LED → GND' },
        ],
      },
    ],
    tips: [
      'If a motor spins the wrong way, swap its two wires (or swap the HIGH/LOW on its two input pins).',
      'analogWrite on the Enable pins sets speed (0–255); the two Input pins set direction.',
      'Real L298N: remove the ENA/ENB jumpers and wire ENA→D5, IN1→D7, IN2→D8, ENB→D6, IN3→D11, IN4→D12, the same as above.',
      GROUND_TIP,
    ],
    simNotes: {
      1: 'No physical track in simulation: make a table of sensor patterns (line left, centre, right, lost), set them with the photoresistor sliders, and record what the motors do. Screen-record it instead of a lap time.',
      2: 'In simulation, tune PID on a small Python model of a two-wheeled robot following a line (Colab is fine; ask the tutor for a starter model). Keep the same PID function as in your sketch and compare it with bang-bang using the model’s error plots.',
      3: 'In simulation, show line-loss search, the start button and the status LED working by changing the sliders, and screen-record the demo.',
    },
    ask: ['My motor doesn’t spin in Tinkercad. Check my L293D wiring.', 'How do I turn my 3 sensor readings into one position error for PID?'],
  },

  'rob-obstacle-rover': {
    board: 'Arduino Uno',
    sim: TINKERCAD,
    parts: [
      { part: 'Arduino Uno', sim: 'Arduino Uno R3', qty: 1 },
      { part: 'HC-SR04 ultrasonic sensor', sim: 'Ultrasonic Distance Sensor (4-pin)', qty: 1, note: 'During the simulation, click the sensor and drag the object to change the distance.' },
      { part: 'SG90 servo (scanning)', sim: 'Positional Micro Servo', qty: 1 },
      { part: 'L293D motor driver (or L298N)', sim: 'H-bridge Motor Driver (L293D)', qty: 1, note: 'Wokwi has no DC motors, so this project uses Tinkercad.' },
      { part: 'Geared DC motors', sim: 'Hobby Gearmotor (or DC Motor)', qty: 2 },
      { part: 'Battery for the motors', sim: '9V Battery', qty: 1 },
    ],
    wiring: [
      {
        group: 'HC-SR04 and servo → Uno',
        rows: [
          { from: 'HC-SR04 VCC', to: '5V' },
          { from: 'HC-SR04 TRIG', to: 'D10' },
          { from: 'HC-SR04 ECHO', to: 'D11' },
          { from: 'HC-SR04 GND', to: 'GND' },
          { from: 'Servo signal', to: 'D9' },
          { from: 'Servo power / ground', to: '5V / GND' },
        ],
      },
      {
        group: 'L293D → Uno and motors',
        rows: [
          { from: 'Pin 1 (Enable 1,2)', to: 'D5 (PWM)' },
          { from: 'Pin 2 / Pin 7 (Inputs 1, 2)', to: 'D4 / D7' },
          { from: 'Pins 3 and 6', to: 'Left motor' },
          { from: 'Pin 9 (Enable 3,4)', to: 'D6 (PWM)' },
          { from: 'Pin 10 / Pin 15 (Inputs 3, 4)', to: 'D8 / D12' },
          { from: 'Pins 11 and 14', to: 'Right motor' },
          { from: 'Pin 16 (logic) / Pin 8 (motors)', to: '5V / Battery +' },
          { from: 'Pins 4, 5, 12, 13', to: 'GND and Battery − (common ground)' },
        ],
      },
    ],
    tips: [
      'Distance in cm ≈ echo pulse width in µs ÷ 58. Use pulseIn() with a timeout so a missing echo doesn’t freeze your loop.',
      'The Servo library uses Timer1, which disables PWM on D9/D10. That’s why the motors’ PWM is on D5/D6.',
      'On a real rover, power the servo and motors from the battery side (through a 5V regulator for the servo) and keep GND common.',
      GROUND_TIP,
    ],
    simNotes: {
      0: 'In simulation, set the object to 10, 30 and 100 cm with the drag handle and compare with your printed distance.',
      2: 'In simulation, test the state machine by moving the object closer and farther during the run, and screen-record each state change.',
      3: 'In simulation, run 5 scripted scenarios instead of room layouts (for example: wall ahead, wall on the left, dead end, object appears suddenly, clear path) by moving the object at the right moments, and record the success rate.',
    },
    ask: ['My ultrasonic sensor always prints 0. Check my TRIG/ECHO wiring and code.', 'How do I scan 5 angles with the servo without delay()?'],
  },

  // ---------------- EV ----------------
  'ev-charger-buck': {
    board: 'Synchronous buck power stage (simulation only)',
    connect: 'Connect these nodes (name each wire with F4 → Label Net)',
    sim: {
      name: 'LTspice',
      url: 'https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html',
      start: [
        'Install LTspice (free). File → New Schematic.',
        'Press P (component) and type the names in the table. G places ground, W draws wires, F4 names a node (IN, SW, OUT…).',
        'Right-click each part to set its value. For MOSFETs: right-click → Pick New MOSFET and choose one rated well above your input voltage (for 60 V in, pick an 80–100 V part).',
        'Simulate → Edit Simulation Cmd → Transient, then Run and click wires to plot voltages, parts to plot currents.',
      ],
    },
    parts: [
      { part: 'Input supply (Vin)', sim: 'voltage', qty: 1, note: 'DC value = your spec, e.g. 60 V' },
      { part: 'High-side and low-side MOSFETs', sim: 'nmos', qty: 2 },
      { part: 'Gate drive sources (one per MOSFET)', sim: 'voltage (set to PULSE)', qty: 2 },
      { part: 'Inductor', sim: 'ind', qty: 1, note: 'Value from your Week 1 sizing' },
      { part: 'Output capacitor (with ESR)', sim: 'cap', qty: 1, note: 'Right-click → set capacitance and Series Resistance (ESR)' },
      { part: 'Load: resistor (Week 2) or battery model (Week 3)', sim: 'res, or voltage + res', qty: 1 },
    ],
    wiring: [
      {
        group: 'Power stage',
        rows: [
          { from: 'Vin +', to: 'node IN', note: 'Vin − to ground' },
          { from: 'High-side MOSFET drain / source', to: 'IN / SW' },
          { from: 'Low-side MOSFET drain / source', to: 'SW / ground' },
          { from: 'Inductor', to: 'SW → OUT' },
          { from: 'Output capacitor', to: 'OUT → ground' },
          { from: 'Load resistor (Week 2)', to: 'OUT → ground', note: 'R = Vout / Iout, e.g. 48 V / 10 A = 4.8 Ω' },
          { from: 'Battery model (Week 3)', to: 'OUT → Rbatt → node BAT → voltage source (pack voltage) → ground' },
        ],
      },
      {
        group: 'Gate drive (the part beginners get stuck on)',
        rows: [
          { from: 'High-side gate source +', to: 'high-side gate', note: 'its − goes to SW, not ground: a “floating” source, like a real bootstrap driver' },
          { from: 'Low-side gate source +', to: 'low-side gate', note: '− to ground' },
          { from: 'Example, 100 kHz, D = 0.8, 100 ns dead time', to: 'High: PULSE(0 10 0 10n 10n 7.8u 10u) · Low: PULSE(0 10 7.9u 10n 10n 1.9u 10u)', note: 'adjust the on-times to your own duty cycle; both off for 100 ns at each edge' },
        ],
      },
    ],
    tips: [
      'Use a small maximum time step so ripple is visible, e.g. .tran 0 5m 4m 10n (skips start-up, plots the last 1 ms).',
      'Plot I(L1) for inductor ripple and V(OUT) for output ripple; zoom into a few switching periods to compare with your calculations.',
      'Never let both gate pulses overlap (shoot-through): check V(gates) on the same plot.',
      'For losses, use .meas to average power in each MOSFET, e.g. .meas TRAN Phs AVG V(IN,SW)*Id(M1) (then the same for the low-side part).',
    ],
    ask: ['How do I set up the PULSE sources for my duty cycle with dead time?', 'My output voltage is wrong in LTspice. What should I check?'],
  },

  'ev-bms-prototype': {
    board: 'ESP32 DevKit',
    sim: WOKWI_ESP32,
    parts: [
      { part: 'ESP32 DevKit', sim: 'ESP32 (already on the canvas)', qty: 1 },
      { part: 'Potentiometers as 4 simulated cells', sim: 'Potentiometer', qty: 4 },
      { part: 'Potentiometer as the current sensor', sim: 'Potentiometer', qty: 1 },
      { part: 'NTC temperature sensor', sim: 'Analog Temperature Sensor (NTC)', qty: 1 },
      { part: 'Contactor (relay) and indicator LEDs', sim: 'Relay Module, LED ×6, Resistor 220 Ω ×6', qty: 1 },
    ],
    wiring: [
      {
        group: 'Cells, current and temperature → ESP32 (ADC1 pins only)',
        rows: [
          { from: 'Cell 1–4 potentiometer SIG', to: 'GPIO 32, 33, 34, 35', note: 'each pot: VCC→3V3, GND→GND' },
          { from: 'Current potentiometer SIG', to: 'GPIO 39 (VN)' },
          { from: 'NTC sensor OUT', to: 'GPIO 36 (VP)', note: 'VCC→3V3, GND→GND' },
        ],
      },
      {
        group: 'Outputs → ESP32',
        rows: [
          { from: 'Relay Module IN', to: 'GPIO 26', note: 'VCC→5V, GND→GND (the “contactor”)' },
          { from: 'Contactor LED', to: 'GPIO 27 → 220 Ω → LED → GND' },
          { from: 'Balancing LEDs (cells 1–4)', to: 'GPIO 16, 17, 18, 19 → 220 Ω → LED → GND' },
          { from: 'Fault LED (red)', to: 'GPIO 25 → 220 Ω → LED → GND' },
        ],
      },
    ],
    tips: [
      'A pot gives 0–3.3V. Read it with analogReadMilliVolts() and map it in code to a cell voltage of 2.5–4.2 V (and the current pot to, say, −20 to +20 A).',
      'Wokwi’s NTC module uses a 10 kΩ NTC with Beta = 3950. Use the Beta equation with the ESP32’s 12-bit range (0–4095).',
      ESP32_PINS_TIP,
      'Never connect real lithium cells to this circuit. Simulation only, or a supervised lab.',
    ],
    ask: ['How do I map a potentiometer reading to a cell voltage between 2.5 and 4.2 V?', 'How do I convert the NTC reading to °C with the Beta equation?'],
  },
};

export function hardwareFor(projectId: string): HardwareKit | null {
  return HARDWARE[projectId] ?? null;
}

/** Plain-text pin map for the AI tutor and reviewer prompts. */
export function hardwareText(projectId: string, week?: number): string {
  const k = HARDWARE[projectId];
  if (!k) return '';
  const lines = [`Board: ${k.board}. Simulator: ${k.sim.name}.`, 'Standard pin map shown to the student (use these exact pins in answers):'];
  for (const g of k.wiring) for (const r of g.rows) lines.push(`- ${g.group}: ${r.from} → ${r.to}${r.note ? ` (${r.note})` : ''}`);
  lines.push(`Simulator part names: ${k.parts.map((p) => `${p.part} = "${p.sim}"`).join('; ')}`);
  lines.push(`Tips shown: ${k.tips.join(' ')}`);
  const note = week !== undefined ? k.simNotes?.[week as 0 | 1 | 2 | 3] : undefined;
  if (note) lines.push(`Accepted simulation alternative for this week: ${note}`);
  return lines.join('\n');
}
