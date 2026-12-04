// "Where this leads": job roles per track, what each one does, and which Altrion projects build toward it.
// Shown on the Guide page (#career-<track>) and linked from every project page.

import type { TrackId } from './projects';

export type Role = { role: string; what: string; skills: string[]; projects: string[] };
export type Career = { short: string; intro: string; roles: Role[]; next: string[] };

export const CAREERS: Partial<Record<TrackId, Career>> = {
  vlsi: {
    short: 'VLSI roles: RTL design, verification, physical design, FPGA',
    intro: 'Chip companies hire for a few distinct roles. Most freshers start in RTL design or design verification (DV); physical design is the backend. Pick projects that match the role you want, and say that role in your resume summary.',
    roles: [
      {
        role: 'RTL / front-end design engineer',
        what: 'Turns a specification into synthesizable RTL: datapaths, FSMs, interfaces, clock-domain crossings, then checks lint and synthesis results.',
        skills: ['Verilog/SystemVerilog RTL', 'FSMs and pipelining', 'Clock-domain crossing', 'Bus protocols (APB, AXI)', 'Synthesis basics'],
        projects: ['vlsi-uart-tx', 'vlsi-mini-cpu', 'vlsi-async-fifo', 'vlsi-riscv-core'],
      },
      {
        role: 'Design verification (DV) engineer',
        what: 'Proves the RTL is correct before it becomes silicon: builds testbenches, writes random tests, measures coverage and hunts bugs. One of the largest hiring areas in India.',
        skills: ['SystemVerilog classes', 'UVM', 'Constrained random and coverage', 'Assertions (SVA)', 'Scripting (Python or Perl)'],
        projects: ['vlsi-apb-verification', 'vlsi-async-fifo', 'vlsi-riscv-core'],
      },
      {
        role: 'Physical design / STA engineer',
        what: 'Takes the synthesized netlist to a layout: floorplan, placement, clock tree, routing, then closes timing, power and physical checks.',
        skills: ['Static timing analysis', 'Floorplanning, CTS and routing', 'DRC/LVS', 'Linux and Tcl scripting'],
        projects: ['vlsi-rtl-to-gds'],
      },
      {
        role: 'FPGA engineer',
        what: 'Builds and debugs designs on FPGAs for prototyping, defence, telecom and test equipment: RTL plus timing constraints and lab bring-up.',
        skills: ['RTL design', 'Timing constraints', 'Vivado or Quartus', 'On-board debugging'],
        projects: ['vlsi-uart-tx', 'vlsi-mini-cpu', 'vlsi-riscv-core'],
      },
    ],
    next: [
      'Linux command line, plus Python or Tcl scripting: every role uses them daily',
      'Digital design fundamentals interviewers always ask: setup/hold, CDC, FSMs, pipelining',
      'Analog or custom layout instead? Learn transistor-level design with ngspice, Xschem and Magic on the free SKY130 PDK',
      'Interested in ML + chips? The Gate-Delay Predictor in the ML track is a good bridge',
    ],
  },
  embedded: {
    short: 'Embedded roles: firmware, IoT, automotive, embedded Linux',
    intro: 'Embedded engineers write the software that runs on the hardware itself. Most roles start from solid C, debugging skill and one bus or RTOS you know well.',
    roles: [
      { role: 'Firmware engineer', what: 'Writes drivers and application code for microcontrollers: peripherals, interrupts, timing and low power.', skills: ['Embedded C', 'Interrupts and timers', 'I2C, SPI, UART', 'Reading datasheets'], projects: ['emb-led-matrix', 'emb-smart-lock', 'emb-stm32-baremetal'] },
      { role: 'IoT engineer', what: 'Connects devices to the cloud: sensors, Wi-Fi/BLE, MQTT, dashboards and over-the-air updates.', skills: ['ESP32', 'MQTT and HTTP', 'Low-power design', 'Basic web dashboards'], projects: ['emb-temp-logger', 'emb-iot-mqtt'] },
      { role: 'RTOS / automotive embedded engineer', what: 'Builds multitasking, safety-aware software, often for vehicles (CAN, AUTOSAR) and industrial products.', skills: ['FreeRTOS', 'Task design and synchronisation', 'CAN basics', 'Testing and debugging'], projects: ['emb-freertos-hub', 'emb-stm32-baremetal'] },
    ],
    next: ['C pointers, memory and bit manipulation (interview favourites)', 'A logic analyser or oscilloscope workflow for debugging buses', 'Embedded Linux on a Raspberry Pi once you are comfortable with microcontrollers'],
  },
  ml: {
    short: 'ML roles: ML engineer, data scientist, computer vision, ML for chips',
    intro: 'ML jobs reward people who can show a full loop: clean data, a baseline, a measured improvement and something deployed that others can use.',
    roles: [
      { role: 'ML engineer', what: 'Trains, evaluates and ships models into products, then keeps them working.', skills: ['Python, PyTorch or scikit-learn', 'Evaluation and error analysis', 'Deployment (APIs, apps)'], projects: ['ml-digit-recognizer', 'ml-transformer-classifier', 'ml-notes-chatbot'] },
      { role: 'Data scientist', what: 'Finds patterns in data and builds models that support decisions.', skills: ['pandas and SQL', 'Statistics', 'Feature engineering', 'Clear plots and reports'], projects: ['ml-house-price'] },
      { role: 'Computer vision engineer', what: 'Builds detection, segmentation and recognition systems for cameras and images.', skills: ['CNNs and detectors', 'Datasets and labelling', 'Speed vs accuracy trade-offs'], projects: ['ml-yolo-detector', 'ml-digit-recognizer'] },
      { role: 'ML for chip design (EDA)', what: 'Uses ML to predict timing, power or congestion and speed up chip design tools.', skills: ['ML basics', 'Timing and standard-cell basics', 'Python data pipelines'], projects: ['ml-gate-delay'] },
    ],
    next: ['Statistics and linear algebra basics behind your models', 'SQL for working with real data', 'Read one recent paper in your area and reproduce a small result'],
  },
  robotics: {
    short: 'Robotics roles: robotics software, controls, perception, automation',
    intro: 'Robotics teams mix software, control and hardware. A strong portfolio shows a robot (real or simulated) doing a task reliably, with numbers.',
    roles: [
      { role: 'Robotics software engineer', what: 'Builds the robot’s software stack: ROS 2 nodes, navigation, simulation and testing.', skills: ['ROS 2 (Python or C++)', 'Linux', 'Gazebo simulation', 'Navigation (Nav2)'], projects: ['rob-ros2-turtle', 'rob-ros2-navigation'] },
      { role: 'Controls engineer', what: 'Designs the controllers that make motion stable and accurate.', skills: ['PID and state-space control', 'Modelling', 'Tuning from data'], projects: ['rob-line-follower', 'rob-self-balancing'] },
      { role: 'Motion planning / manipulation', what: 'Plans how arms and mobile robots move safely through space.', skills: ['Kinematics', 'Trajectory planning', 'Linear algebra'], projects: ['rob-2link-arm'] },
      { role: 'Mechatronics / automation engineer', what: 'Builds and integrates machines with sensors, motors and controllers, including industrial automation.', skills: ['Sensors and actuators', 'Microcontrollers', 'State machines'], projects: ['rob-obstacle-rover', 'rob-line-follower'] },
    ],
    next: ['Linear algebra and basic control theory', 'C++ for performance-critical robot code', 'Computer vision basics for perception'],
  },
};

export function careerFor(track: string | null | undefined): Career | undefined {
  return track ? CAREERS[track as TrackId] : undefined;
}
