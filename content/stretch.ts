// "Go further": optional extras for students who finish a week early or already know the basics.
// Never required for approval. The tutor knows them, and reviewers may credit them in the score.

export const STRETCH: Record<string, string[]> = {
  // ---------------- Machine Learning ----------------
  'ml-house-price': [
    'Compare 3 models (linear, random forest, gradient boosting) with 5-fold cross-validation and a table of RMSE ± std',
    'Explain predictions with SHAP or permutation importance, and show one house the model gets badly wrong and why',
    'Wrap the final pipeline in a small Streamlit app with input checks',
  ],
  'ml-digit-recognizer': [
    'Add data augmentation and batch norm and show the accuracy change on the same test set',
    'Export the model to ONNX and run it in the browser or on a phone-sized input',
    'Test robustness: rotate, blur and shift test digits and plot accuracy vs distortion',
  ],
  'ml-notes-chatbot': [
    'Build a 20-question evaluation set and measure retrieval hit rate and answer correctness before and after a change',
    'Compare two chunk sizes or two embedding models and explain the trade-off',
    'Add a “not in the notes” answer when retrieval confidence is low, and test it',
  ],
  'ml-gate-delay': [
    'Add slew and fanout features from more cell types and test on cells the model never saw',
    'Compare your model with simple interpolation of the .lib table and report where ML actually helps',
    'Predict delay for a short path (a chain of cells) and compare with the sum of table values',
  ],
  'ml-yolo-detector': [
    'Report mAP per class and add images for the weakest class, then re-train and compare',
    'Quantize or export the model (ONNX/TFLite) and measure speed vs accuracy',
    'Run it on a live webcam stream with an FPS counter',
  ],
  'ml-transformer-classifier': [
    'Try LoRA fine-tuning and compare accuracy, training time and model size with full fine-tuning',
    'Do error analysis: group wrong predictions by reason and fix the biggest group with data',
    'Add a confidence threshold that routes unsure texts to “needs human review”',
  ],

  // ---------------- VLSI ----------------
  'vlsi-alu': [
    'Replace the ripple-carry adder with a carry-lookahead adder and compare cell count and logic depth in Yosys',
    'Make the ALU width a parameter (4, 8, 16) and verify every width',
    'Add assertions for the flags and run the same tests on an FPGA or in Verilator',
  ],
  'vlsi-traffic-fsm': [
    'Compare binary, Gray and one-hot state encodings in Yosys (cells and flip-flops)',
    'Add an emergency-vehicle override and a night-time flashing mode without breaking the safety rule',
    'Check the safety rule with a SystemVerilog assertion that runs every cycle',
  ],
  'vlsi-uart-tx': [
    'Add parity and a configurable number of stop bits, with tests for each setting',
    'Add 16× oversampling RX with framing-error detection and a TX→RX loopback with random bytes',
    'Put a small FIFO in front of TX so bytes can be queued while it is busy',
  ],
  'vlsi-mini-cpu': [
    'Add CALL/RET with a stack pointer and write a program that uses a subroutine',
    'Turn the single-cycle design into a 2- or 3-stage pipeline and handle the branch hazard',
    'Add a memory-mapped output port and print a result through your UART TX',
  ],
  'vlsi-async-fifo': [
    'Rewrite the testbench in SystemVerilog with a class-based scoreboard and a covergroup',
    'Add almost-full and almost-empty flags with programmable thresholds',
    'Run a lint or CDC check (Verilator --lint-only) and explain every warning',
  ],
  'vlsi-riscv-core': [
    'Pipeline the core into 5 stages (IF, ID, EX, MEM, WB) with forwarding and hazard detection',
    'Run the official riscv-tests (or riscv-arch-test) for RV32I and report the pass list',
    'Add the M extension (multiply/divide) or CSRs with a cycle counter and measure CPI',
  ],
  'vlsi-apb-verification': [
    'Add wait states (PREADY low) to the DUT and cover them in the covergroup',
    'Build a UVM register model (uvm_reg) and use frontdoor and backdoor access',
    'Run a regression script over 20 seeds and merge the coverage results',
  ],
  'vlsi-rtl-to-gds': [
    'Harden a bigger block (your FIFO or mini CPU) with tiles set to 1x2 or 2x2 in info.yaml, and compare area and slack with your small design',
    'Run the flow locally with LibreLane and try two different utilisation or clock settings',
    'Open the GDS in KLayout and identify one standard cell’s transistors and layers',
  ],

  // ---------------- Robotics ----------------
  'rob-line-follower': [
    'Log error vs time while tuning PID and show plots for under-, over- and well-damped gains',
    'Handle sharp 90° turns and line gaps with a recovery state',
    'Add speed scheduling: slow down on curves, speed up on straights, and compare lap times',
  ],
  'rob-obstacle-rover': [
    'Filter the ultrasonic readings (median of 5) and show noisy vs filtered data',
    'Add a wall-following mode with a P controller on side distance',
    'Count success rate over 20 test layouts and fix the most common failure',
  ],
  'rob-ros2-turtle': [
    'Add a custom message or action that drives a full shape and reports progress',
    'Write a launch file with parameters and record a rosbag of a run',
    'Control two turtles at once with namespaces, one following the other',
  ],
  'rob-2link-arm': [
    'Add joint limits and pick the IK solution (elbow up/down) that respects them',
    'Plan a straight-line Cartesian path and compare it with a joint-space path',
    'Add a third link or a simple Jacobian-based velocity controller',
  ],
  'rob-ros2-navigation': [
    'Tune the costmap and planner parameters and compare path length and time',
    'Add waypoint following through a list of goals with a status report',
    'Measure localisation error in simulation against ground truth',
  ],
  'rob-self-balancing': [
    'Design an LQR controller and compare it with your PID on the same disturbance',
    'Add a complementary or Kalman filter for the tilt angle and show the improvement',
    'Make it hold position, not just balance, with an outer loop',
  ],

  // ---------------- Embedded ----------------
  'emb-temp-logger': [
    'Add a ring buffer so readings survive Wi-Fi drops, then upload them when it reconnects',
    'Measure current or estimate battery life with deep sleep vs always on',
    'Add over-the-air (OTA) updates',
  ],
  'emb-led-matrix': [
    'Drive the matrix from a timer interrupt so scrolling stays smooth while the main loop does other work',
    'Chain two modules and scroll text across both',
    'Receive new text over UART or Bluetooth and store it in flash',
  ],
  'emb-iot-mqtt': [
    'Use TLS to a hosted broker and explain what it protects',
    'Add retained messages, last will and QoS 1, and test a disconnect',
    'Store data in a time-series database and plot a week of readings',
  ],
  'emb-smart-lock': [
    'Lock out after 3 wrong codes with a growing wait time, stored across resets',
    'Add a second factor (RFID or a phone over Bluetooth) in simulation',
    'Write the state machine as a table and unit-test it on your laptop',
  ],
  'emb-freertos-hub': [
    'Measure task stack high-water marks and CPU use, then right-size the stacks',
    'Show a priority-inversion case and fix it with a mutex',
    'Add a watchdog that restarts a stuck task and log why it happened',
  ],
  'emb-stm32-baremetal': [
    'Drive UART with DMA and compare CPU load with interrupt-driven UART',
    'Write your own startup file and linker script and explain each section',
    'Add a tiny command shell over UART to read and set registers',
  ],
};

export function stretchFor(projectId: string): string[] {
  return STRETCH[projectId] ?? [];
}
