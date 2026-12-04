// Where the student actually does the work, per project, with per-week overrides.
// guide = anchor on /guide; yt = word added to YouTube searches so results match the track.

export type Workspace = { tool: string; guide: string; steps: string[] };
type Entry = { yt: string; base: Workspace; weeks?: Partial<Record<0 | 1 | 2 | 3, Workspace>> };

const COLAB = (name: string): Workspace => ({
  tool: 'Google Colab (free, in your browser)',
  guide: 'colab',
  steps: [
    `Open colab.research.google.com → New notebook → rename it "${name}".`,
    'Write and run your code one cell at a time; add a text cell above each step saying what it does.',
    'Save it to your GitHub repo: File → Save a copy in GitHub.',
  ],
});
const VERILOG: Workspace = {
  tool: 'EDA Playground (browser) or Icarus Verilog on your laptop',
  guide: 'verilog',
  steps: [
    'Open edaplayground.com (log in) or make a folder on your laptop.',
    'Put the hardware in design.v and the testbench in tb.v (in EDA Playground: right pane = design, left pane = testbench).',
    'Run with Icarus Verilog and open the waveform (EPWave or GTKWave) to check your signals.',
  ],
};
const YOSYS: Workspace = {
  tool: 'Yosys on your laptop (Ubuntu/WSL) for synthesis, plus your simulator',
  guide: 'verilog',
  steps: [
    'Install: sudo apt install yosys (Ubuntu or WSL on Windows).',
    'Run: yosys -p "read_verilog design.v; synth -top <your_top>; stat" and save the output.',
    'Put the synthesis report and a schematic screenshot in your repo.',
  ],
};
const PAPER = (what: string): Workspace => ({
  tool: 'Paper or a free diagram tool (diagrams.net), plus a README',
  guide: 'github',
  steps: [`Draw ${what} on paper or at app.diagrams.net.`, 'Take a clear photo or export a PNG.', 'Add it to your repo with a short explanation in the README.'],
});
const STREAMLIT: Workspace = {
  tool: 'VS Code (or GitHub’s editor) + Streamlit Community Cloud or Hugging Face Spaces',
  guide: 'colab',
  steps: [
    'Create app.py and requirements.txt in your repo (you can write them in GitHub’s editor).',
    'Test locally with: streamlit run app.py (or skip and deploy directly).',
    'Deploy for free on Streamlit Community Cloud or Hugging Face Spaces and put the live link in your README.',
  ],
};
const GRADIO_SPACE: Workspace = {
  tool: 'Google Colab or Hugging Face Spaces (Gradio)',
  guide: 'colab',
  steps: [
    'Build the Gradio app in Colab first; demo.launch(share=True) gives a temporary public link.',
    'For a permanent demo, create a Hugging Face Space (Gradio) and upload app.py, requirements.txt and your model.',
    'Put the demo link in your README.',
  ],
};
const WOKWI = (board: string): Workspace => ({
  tool: `Wokwi simulator (${board}) in your browser, or your real board with Arduino IDE`,
  guide: 'wokwi',
  steps: [
    `Open wokwi.com, sign in, start a new ${board} project.`,
    'Add the parts with the blue + button and wire them exactly as in “Parts & wiring” above.',
    'Write code in sketch.ino, press ▶ to run, read the Serial Monitor; save and copy the project link for your README.',
  ],
});
const TINKERCAD: Workspace = {
  tool: 'Tinkercad Circuits in your browser, or your real kit with Arduino IDE',
  guide: 'tinkercad',
  steps: [
    'Open tinkercad.com/circuits → Create → Circuit, drag in an Arduino Uno and a breadboard.',
    'Add the parts and wire them exactly as in “Parts & wiring” above (it lists stand-ins for missing parts).',
    'Code → Text, write your sketch, Start Simulation; share the link in your README.',
  ],
};
const ROS: Workspace = {
  tool: 'Ubuntu terminal (WSL on Windows, or Ubuntu) with ROS 2 Jazzy, or The Construct in the browser',
  guide: 'ros2',
  steps: [
    'Open a terminal and run: source /opt/ros/jazzy/setup.bash',
    'Create a workspace: mkdir -p ~/ros2_ws/src && cd ~/ros2_ws/src, then make your package there.',
    'Write nodes in VS Code, build with colcon build, and run them with ros2 run / ros2 launch.',
  ],
};
const PY_LOCAL: Workspace = {
  tool: 'Python on your laptop (VS Code) or Google Colab',
  guide: 'colab',
  steps: ['Create a .py file or a Colab notebook for this week.', 'Run it and save the plots it makes as PNG files.', 'Upload code and plots to your GitHub repo.'],
};
const SPICE: Workspace = {
  tool: 'LTspice (or ngspice) on your laptop',
  guide: 'spice',
  steps: ['File → New Schematic, place the parts and wire the circuit.', 'Set up a .tran simulation and run it; click wires to plot voltages and currents.', 'Save the .asc file and plot screenshots to your repo.'],
};

export const WORKSPACES: Record<string, Entry> = {
  'ml-house-price': { yt: 'Python', base: COLAB('house-price-week1'), weeks: { 3: STREAMLIT } },
  'ml-digit-recognizer': { yt: 'PyTorch', base: COLAB('digit-recognizer'), weeks: { 3: GRADIO_SPACE } },
  'ml-notes-chatbot': { yt: 'Python', base: COLAB('notes-chatbot'), weeks: { 3: STREAMLIT } },
  'ml-gate-delay': {
    yt: 'Python',
    base: COLAB('gate-delay'),
    weeks: {
      0: {
        tool: 'A text editor (VS Code) to read the SKY130 .lib file, plus a README',
        guide: 'github',
        steps: ['Download a SKY130 standard-cell liberty (.lib) file from the SkyWater PDK repository.', 'Open it in VS Code and search (Ctrl+F) for an inverter cell and its "cell_rise" table.', 'Write what index_1, index_2 and the values mean in your README.'],
      },
      3: STREAMLIT,
    },
  },
  'ml-yolo-detector': {
    yt: 'YOLO',
    base: COLAB('yolo-detector'),
    weeks: {
      0: {
        tool: 'Your phone camera + Label Studio or Roboflow (free, browser) for labelling',
        guide: 'colab',
        steps: ['Take your photos and copy them to your laptop or Google Drive.', 'Create a project in Roboflow or Label Studio, upload the images and draw boxes.', 'Export in YOLO format and upload the dataset (or a Drive link) for Colab.'],
      },
      3: GRADIO_SPACE,
    },
  },
  'ml-transformer-classifier': { yt: 'Hugging Face', base: COLAB('transformer-classifier'), weeks: { 3: GRADIO_SPACE } },

  'vlsi-alu': { yt: 'Verilog', base: VERILOG, weeks: { 3: YOSYS } },
  'vlsi-traffic-fsm': { yt: 'Verilog', base: VERILOG, weeks: { 0: PAPER('your state diagram and timing table') } },
  'vlsi-uart-tx': { yt: 'Verilog', base: VERILOG, weeks: { 0: PAPER('the UART frame and your module ports') } },
  'vlsi-mini-cpu': {
    yt: 'Verilog',
    base: VERILOG,
    weeks: {
      0: PAPER('your instruction table and datapath'),
      3: { tool: 'Python (Colab or laptop) for the assembler, plus your simulator', guide: 'colab', steps: ['Write assembler.py that reads a .asm text file and writes a .hex file.', 'Load the .hex into your CPU with $readmemh and run it.', 'Upload the assembler, programs and waveforms.'] },
    },
  },
  'vlsi-async-fifo': { yt: 'Verilog', base: VERILOG, weeks: { 3: { ...YOSYS, tool: 'Your simulator for random tests + Yosys for synthesis' } } },
  'vlsi-riscv-core': {
    yt: 'RISC-V',
    base: VERILOG,
    weeks: {
      2: { tool: 'RARS (Java app) to assemble programs + your Verilog simulator', guide: 'verilog', steps: ['Download RARS (needs Java) and write a small program in .asm.', 'Assemble it and use File → Dump Memory to export the machine code as hex.', 'Load the hex into your core with $readmemh and compare results.'] },
    },
  },
  'vlsi-apb-verification': {
    yt: 'SystemVerilog',
    base: {
      tool: 'EDA Playground with Aldec Riviera Pro (browser)',
      guide: 'verilog',
      steps: ['Open edaplayground.com, log in with Google and pick Aldec Riviera Pro.', 'Design (RTL) in design.sv, testbench files in the left pane; add files with +.', 'Run, check the log and EPWave, then Save and copy the files into your GitHub repo.'],
    },
    weeks: {
      3: { tool: 'EDA Playground with Riviera Pro and UVM 1.2', guide: 'verilog', steps: ['Set UVM / OVM to UVM 1.2 in Languages & Libraries.', 'Choose the test with +UVM_TESTNAME=<your_test> in Run Options.', 'Save one playground per test and link them in your verification report.'] },
    },
  },
  'vlsi-rtl-to-gds': {
    yt: 'OpenLane SKY130',
    base: {
      tool: 'Your GitHub repo (made from the Tiny Tapeout template) + GitHub Actions',
      guide: 'github',
      steps: ['Edit src/ (your Verilog), test/test.py (cocotb) and info.yaml, then commit and push.', 'Open the Actions tab and wait for test and gds to finish (green tick).', 'Open the gds run summary for reports, the 3D viewer and the downloadable files.'],
    },
  },

  'rob-line-follower': { yt: 'Arduino', base: TINKERCAD },
  'rob-obstacle-rover': { yt: 'Arduino', base: TINKERCAD },
  'rob-ros2-turtle': { yt: 'ROS 2', base: ROS },
  'rob-2link-arm': {
    yt: 'Python robotics',
    base: PY_LOCAL,
    weeks: { 3: { tool: 'Python on your laptop (VS Code), since clicking on a plot needs a local window', guide: 'colab', steps: ['Install Python and run: pip install numpy matplotlib', 'Run your script with python arm.py so the plot window opens.', 'Record the screen for your demo.'] } },
  },
  'rob-ros2-navigation': { yt: 'ROS 2', base: { ...ROS, steps: [...ROS.steps.slice(0, 1), 'Install the TurtleBot3 simulation packages and launch a Gazebo world.', 'Run SLAM Toolbox / Nav2 launch files and watch everything in RViz.'] } },
  'rob-self-balancing': { yt: 'control systems', base: PY_LOCAL },

  'emb-temp-logger': { yt: 'ESP32', base: WOKWI('ESP32') },
  'emb-led-matrix': { yt: 'Arduino', base: WOKWI('Arduino Uno') },
  'emb-iot-mqtt': {
    yt: 'ESP32',
    base: WOKWI('ESP32'),
    weeks: { 0: { tool: 'A desktop MQTT client (MQTT Explorer or MQTTX) and a free public test broker', guide: 'wokwi', steps: ['Install MQTT Explorer or MQTTX.', 'Connect to a free public test broker and publish/subscribe on your own topic.', 'Write your topic plan in the README.'] } },
  },
  'emb-smart-lock': { yt: 'Arduino', base: WOKWI('Arduino Uno') },
  'emb-freertos-hub': { yt: 'ESP32 FreeRTOS', base: WOKWI('ESP32') },
  'emb-stm32-baremetal': {
    yt: 'STM32',
    base: { tool: 'VS Code + PlatformIO with your STM32 board (or Renode/Wokwi simulation for the first weeks)', guide: 'no-board', steps: ['Install VS Code and the PlatformIO extension; create a project for your board.', 'Write register-level code in src/main.c and upload with an ST-Link.', 'No board yet? Start in Renode or Wokwi and move to hardware for I2C.'] },
  },

  'ev-range-model': { yt: 'electric vehicle', base: COLAB('ev-range-model') },
  'ev-battery-pack': { yt: 'battery', base: COLAB('battery-pack-model') },
  'ev-soc-ekf': { yt: 'battery', base: COLAB('soc-estimation') },
  'ev-bms-prototype': { yt: 'BMS', base: WOKWI('ESP32') },
  'ev-foc-motor': { yt: 'motor control', base: COLAB('foc-motor-control') },
  'ev-charger-buck': { yt: 'power electronics', base: SPICE, weeks: { 0: COLAB('charger-design-calcs') } },
};

export function workspaceFor(projectId: string, week: number): Workspace | null {
  const w = WORKSPACES[projectId];
  if (!w) return null;
  return w.weeks?.[week as 0 | 1 | 2 | 3] ?? w.base;
}

/** YouTube search link for one prerequisite. */
export function youtubeFor(projectId: string, topic: string): string {
  const hint = WORKSPACES[projectId]?.yt ?? '';
  const clean = topic.replace(/^No (kit|board)\?\s*/i, '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const needsHint = hint && !clean.toLowerCase().includes(hint.toLowerCase().split(' ')[0]);
  const q = `${clean}${needsHint ? ' ' + hint : ''} tutorial for beginners`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}
