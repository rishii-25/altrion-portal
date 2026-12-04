// "Before you start: data & tools" for projects without a circuit: where the data, files, accounts and
// tools come from, step by step, with a fallback when the first option fails. Shown on the project page
// and given to the AI tutor, so nobody loses a day just getting started.

export type SetupItem = { label: string; steps: string[]; link?: { label: string; url: string } };
export type SetupKit = { items: SetupItem[]; ask?: string[] };

const VLSI_TOOLS: SetupItem = {
  label: 'Simulator: pick one',
  steps: [
    'Easiest: EDA Playground in the browser (free login). Choose Icarus Verilog, tick “Open EPWave after run”, and keep $dumpfile/$dumpvars in your testbench (template in the Guide).',
    'Windows laptop: download OSS CAD Suite (windows-x64) from its GitHub releases, extract to a folder without spaces (e.g. C:\\oss-cad-suite) and run start.bat. In that window, iverilog, vvp, gtkwave and yosys all work.',
    'Ubuntu/WSL: sudo apt install iverilog gtkwave yosys. Mac: brew install icarus-verilog yosys.',
  ],
  link: { label: 'OSS CAD Suite downloads', url: 'https://github.com/YosysHQ/oss-cad-suite-build/releases' },
};
const VLSI_ASK = ['My waveform is empty in EPWave/GTKWave. What should I check?', 'How do I structure a self-checking testbench for this week?'];

const ROS_SETUP: SetupItem = {
  label: 'ROS 2 on your laptop',
  steps: [
    'Windows 10/11: in PowerShell (admin) run wsl --install -d Ubuntu-24.04, restart, then follow the official ROS 2 Jazzy install for Ubuntu inside it.',
    'Every new terminal: source /opt/ros/jazzy/setup.bash (or add that line to ~/.bashrc once).',
    'Test: ros2 run turtlesim turtlesim_node in one terminal and ros2 run turtlesim turtle_teleop_key in another.',
    'Low-spec laptop or Mac: use The Construct (ROS in the browser) instead.',
  ],
  link: { label: 'ROS 2 Jazzy installation', url: 'https://docs.ros.org/en/jazzy/Installation.html' },
};

const COLAB_GPU: SetupItem = {
  label: 'Colab with a GPU',
  steps: ['colab.research.google.com → New notebook → Runtime → Change runtime type → T4 GPU.', 'Check it with: import torch; print(torch.cuda.is_available()) → True.', 'Free GPU time is limited per day: save checkpoints to Google Drive so a disconnect doesn’t lose your training.'],
};

export const SETUP: Record<string, SetupKit> = {
  // ---------------- Machine Learning ----------------
  'ml-house-price': {
    items: [
      {
        label: 'Get the data (Kaggle)',
        steps: [
          'Sign in at kaggle.com, open the House Prices competition and click Join Competition (or accept the rules on the Rules tab). This is needed once before downloading.',
          'Data tab → Download All → unzip → you need train.csv (and data_description.txt to understand the columns).',
          'In Colab: drag train.csv into the Files panel (left), then df = pd.read_csv("train.csv").',
        ],
        link: { label: 'Kaggle House Prices', url: 'https://www.kaggle.com/c/house-prices-advanced-regression-techniques' },
      },
      {
        label: 'Kaggle not working? Use the built-in dataset',
        steps: ['from sklearn.datasets import fetch_california_housing', 'df = fetch_california_housing(as_frame=True).frame  (target column: MedHouseVal)', 'Do the same tasks on it and say in your README which dataset you used. Reviewers accept either.'],
      },
    ],
    ask: ['How do I download the Kaggle dataset into Colab?', 'What does each column in data_description.txt mean for my first plots?'],
  },
  'ml-digit-recognizer': {
    items: [
      { label: 'Get the data', steps: ['No download needed: torchvision.datasets.MNIST(root="data", train=True, download=True, transform=...) fetches it the first time.', 'Use train=False for the test set.'] },
      COLAB_GPU,
    ],
    ask: ['How do I load MNIST with a DataLoader and show 16 images?'],
  },
  'ml-notes-chatbot': {
    items: [
      { label: 'Your documents', steps: ['Use 3–5 PDFs or text notes from one subject you study (your own notes or open course material).', 'Extract text with pip install pypdf (from pypdf import PdfReader).'] },
      {
        label: 'The LLM: reuse your free Gemini key',
        steps: [
          'Use the same Gemini key you made for the Altrion tutor: pip install google-genai, then from google import genai; client = genai.Client(api_key=...).',
          'Never paste the key in code or GitHub. In Colab, add it under the key icon (Secrets) as GEMINI_API_KEY and read it with from google.colab import userdata; userdata.get("GEMINI_API_KEY").',
          'Pick a current “Flash” model name from AI Studio’s model list.',
          'Prefer offline? Install Ollama and run a small model locally (8 GB RAM or more).',
        ],
        link: { label: 'Gemini API quickstart', url: 'https://ai.google.dev/gemini-api/docs/quickstart' },
      },
    ],
    ask: ['How do I call Gemini from Python without putting my key in the code?', 'How should I chunk my notes for retrieval?'],
  },
  'ml-gate-delay': {
    items: [
      {
        label: 'Get the SKY130 timing file',
        steps: [
          'Open the SKY130 high-density cell library repo, go to the timing folder, and open sky130_fd_sc_hd__tt_025C_1v80.lib (typical corner, 25 °C, 1.8 V).',
          'Click “Download raw file”. It’s large, so open it in VS Code, not Notepad.',
          'Search (Ctrl+F) for cell ("sky130_fd_sc_hd__inv_1") and cell ("sky130_fd_sc_hd__nand2_1"), then find cell_rise / cell_fall tables with index_1 (input transition) and index_2 (output load).',
        ],
        link: { label: 'SKY130 HD library (GitHub)', url: 'https://github.com/google/skywater-pdk-libs-sky130_fd_sc_hd' },
      },
      { label: 'Parsing it in Python', steps: ['Option: pip install liberty-parser to read tables into Python, or write a small regex parser for the tables you need.', 'Upload the .lib to Colab or Google Drive; don’t commit the huge file to GitHub, link to it instead.'] },
    ],
    ask: ['What do index_1, index_2 and the values in a cell_rise table mean?', 'How do I turn the .lib delay tables into a pandas DataFrame?'],
  },
  'ml-yolo-detector': {
    items: [
      { label: 'Label your photos', steps: ['Create a free Roboflow (or Label Studio) project, upload your photos and draw boxes.', 'Export as “YOLOv8 / YOLO” format; you get images/, labels/ and a data.yaml.', 'Keep at least 150 images across your classes, with varied angles and lighting.'] },
      { ...COLAB_GPU, steps: [...COLAB_GPU.steps, 'pip install ultralytics, then train a small pretrained model (e.g. YOLO("yolov8n.pt"), or the newest “n” model in the Ultralytics docs) with .train(data="data.yaml", epochs=50, imgsz=640).'] },
    ],
    ask: ['My data.yaml paths are wrong in Colab. How should they look?'],
  },
  'ml-transformer-classifier': {
    items: [
      { label: 'Pick a dataset', steps: ['Easy start: AG News (4 news topics) with from datasets import load_dataset; ds = load_dataset("ag_news").', 'Or any Hugging Face dataset with 3+ labels; check its card for the label names and licence.'] },
      COLAB_GPU,
      { label: 'Hugging Face account', steps: ['A free account is only needed to push your model or create a Space for the demo (Week 4). Create an access token under Settings → Access Tokens when you get there.'] },
    ],
    ask: ['How do I tokenize my dataset and fine-tune a small model like DistilBERT in Colab?'],
  },

  // ---------------- VLSI ----------------
  'vlsi-alu': { items: [VLSI_TOOLS], ask: VLSI_ASK },
  'vlsi-traffic-fsm': { items: [VLSI_TOOLS], ask: VLSI_ASK },
  'vlsi-uart-tx': { items: [VLSI_TOOLS], ask: VLSI_ASK },
  'vlsi-mini-cpu': { items: [VLSI_TOOLS], ask: VLSI_ASK },
  'vlsi-async-fifo': { items: [VLSI_TOOLS], ask: VLSI_ASK },
  'vlsi-riscv-core': {
    items: [
      VLSI_TOOLS,
      {
        label: 'RARS (to assemble test programs)',
        steps: ['Install Java (Temurin JDK from adoptium.net), then download rars.jar from the RARS releases and double-click it (or java -jar rars.jar).', 'Write a .asm program, Run → Assemble, then File → Dump Memory → .text segment, format “Hexadecimal Text” → load it with $readmemh.'],
        link: { label: 'RARS releases', url: 'https://github.com/TheThirdOne/rars/releases' },
      },
    ],
    ask: [...VLSI_ASK, 'How do I load a RARS hex dump into my instruction memory?'],
  },
  'vlsi-apb-verification': {
    items: [
      {
        label: 'EDA Playground for SystemVerilog and UVM',
        steps: [
          'Log in at edaplayground.com with your Google account.',
          'Tools & Simulators: choose Aldec Riviera Pro. Icarus Verilog does not support classes, randomization or covergroups, so it will not work for this project.',
          'Languages & Libraries: keep SystemVerilog. From Week 4, set UVM / OVM to UVM 1.2 (leave it on None before that).',
          'Tick “Open EPWave after run” and keep $dumpfile/$dumpvars in your top testbench module.',
          'More files: click + next to the file tabs to add apb_if.sv, transaction.sv and so on, then `include them from testbench.sv.',
          'Click Save and put the link in your README. Copy the same files into your GitHub repo too, so reviewers can read them there.',
        ],
        link: { label: 'EDA Playground documentation', url: 'https://eda-playground.readthedocs.io/en/latest/' },
      },
    ],
    ask: ['Why does my UVM test end at time 0?', 'How do I pass the virtual interface to my driver with uvm_config_db?', 'My covergroup shows 0%. What did I miss?'],
  },
  'vlsi-rtl-to-gds': {
    items: [
      {
        label: 'Make your repo from the Tiny Tapeout template',
        steps: [
          'Sign in to GitHub, open the template and click Use this template → Create a new repository (make it Public).',
          'Repository Settings → Pages → Source: GitHub Actions, so the results page can be built.',
          'Open the Actions tab: every push runs the test (cocotb), gds (your layout) and docs checks. A gds build usually takes several minutes.',
          'Building the GDS is free. Submitting to a real chip shuttle is optional and paid, and not needed for this project.',
          'Don’t panic if gds or docs is red on your first push: the untouched template fails those checks until you rename the top module and fill in info.yaml and docs/info.md. The test check should already be green.',
          'Template rules: the top module name starts with tt_um_ (add your GitHub username), the clock port is clk, and the design must fit the tile size in info.yaml (1x1 is plenty for this project).',
          'Everything stays in this one repo: your notes for each week go in docs/week1.md … docs/week4.md, and you submit the repository link every week.',
        ],
        link: { label: 'ttsky-verilog-template', url: 'https://github.com/TinyTapeout/ttsky-verilog-template' },
      },
      {
        label: 'Run the tests on your laptop (optional, faster)',
        steps: [
          'Install Icarus Verilog (OSS CAD Suite on Windows; apt or brew elsewhere) and Python 3.',
          'Install the test requirements: pip install -r test/requirements.txt (or pip install cocotb pytest).',
          'cd test, then run make. The template’s test/README explains the gate-level run.',
          'No setup working? Just push: the test action runs the same tests in GitHub.',
        ],
        link: { label: 'Tiny Tapeout: testing guide', url: 'https://tinytapeout.com/hdl/testing/' },
      },
    ],
    ask: ['My gds action failed. How do I read the log?', 'Where is the timing report in the downloaded run folder?', 'How do I write a cocotb test for my counter?'],
  },

  // ---------------- Robotics (software) ----------------
  'rob-ros2-turtle': { items: [ROS_SETUP], ask: ['ros2 command not found. What did I miss?', 'How do I create a Python package with ros2 pkg create?'] },
  'rob-ros2-navigation': {
    items: [
      ROS_SETUP,
      { label: 'TurtleBot3 simulation', steps: ['Follow the TurtleBot3 e-Manual → Simulation, choosing the Jazzy tab, to install the Gazebo simulation packages.', 'In every terminal: export TURTLEBOT3_MODEL=burger (or add it to ~/.bashrc).', 'Needs 8 GB RAM or more; close other apps while Gazebo runs.'], link: { label: 'TurtleBot3 e-Manual', url: 'https://emanual.robotis.com/docs/en/platform/turtlebot3/overview/' } },
    ],
    ask: ['Gazebo opens but the robot doesn’t appear. What should I check?', 'How do I save the map from SLAM Toolbox?'],
  },
  'rob-2link-arm': {
    items: [{ label: 'Python setup', steps: ['Colab or a laptop with Python: numpy and matplotlib are all you need.', 'Animations in Colab: from IPython.display import HTML; HTML(anim.to_jshtml()) shows a FuncAnimation inline.'] }],
    ask: ['How do I animate the arm with matplotlib in Colab?'],
  },
  'rob-self-balancing': {
    items: [{ label: 'Python setup', steps: ['Colab or a laptop with Python: numpy, scipy and matplotlib.', 'Use a fixed small time step (e.g. 1–5 ms) or scipy.integrate.solve_ivp with max_step set, and plot angle vs time.', 'PyBullet (optional, Week 4) runs on a laptop: pip install pybullet.'] }],
    ask: ['How do I write the equations of motion for an inverted pendulum on wheels?'],
  },

  // ---------------- EV (software) ----------------
  'ev-range-model': {
    items: [
      {
        label: 'Get a drive cycle',
        steps: [
          'EPA publishes UDDS (city), HWFET (highway) and US06 as free tab-separated .txt files: time in seconds and speed (check the header; UDDS is in mph, so multiply by 0.44704 for m/s).',
          'Load it with pd.read_csv(file, sep="\\t", skiprows=...) after looking at the first lines, and plot speed vs time to check it.',
          'Indian context: DieselNet shows the MIDC cycle; you can type its short table into a CSV.',
        ],
        link: { label: 'EPA drive schedules', url: 'https://www.epa.gov/vehicle-and-fuel-emissions-testing/dynamometer-drive-schedules' },
      },
      { label: 'Vehicle parameters', steps: ['Take mass, Cd, frontal area and tyre size from a manufacturer spec sheet or a paper, and cite the source in your README.', 'Typical values if missing: Crr ≈ 0.01, air density 1.2 kg/m³.'] },
    ],
    ask: ['How do I convert a drive cycle into power and energy per second?'],
  },
  'ev-battery-pack': {
    items: [{ label: 'Pick a real cell datasheet', steps: ['Search “<cell name> datasheet pdf” for a common 18650/21700 cell (for example Samsung 50E or Molicel P42A).', 'Note nominal voltage, capacity (Ah), max continuous discharge current, mass and size, and cite the datasheet.'] }],
    ask: ['How many cells in series and parallel do I need for my target?'],
  },
  'ev-soc-ekf': {
    items: [
      {
        label: 'Get battery test data',
        steps: [
          'CALCE battery data → pick a cell with dynamic tests (e.g. DST, US06, FUDS) and download the files; they contain time, current and voltage.',
          'Reference SOC: start from a known full charge and coulomb-count the clean current, then add bias and noise to make your “sensor” current.',
          'Can’t use the files? Generate a test with PyBaMM (drive cycle experiment) and use its SOC as the reference.',
        ],
        link: { label: 'CALCE battery data', url: 'https://calce.umd.edu/battery-data' },
      },
    ],
    ask: ['How do I compute a reference SOC from the CALCE current data?'],
  },
  'ev-foc-motor': {
    items: [{ label: 'Motor parameters and solver', steps: ['Take Rs, Ld, Lq, flux linkage, pole pairs and inertia from a real PMSM/BLDC datasheet (a gimbal or e-scooter hub motor) and cite it.', 'Use scipy.integrate.solve_ivp with a small max_step (switching-level detail needs µs steps; average models can use ~0.1 ms).'] }],
    ask: ['How do I set up the dq-axis motor model in solve_ivp?'],
  },
};

export function setupFor(projectId: string): SetupKit | null {
  return SETUP[projectId] ?? null;
}

/** Plain text for the AI tutor prompt. */
export function setupText(projectId: string): string {
  const k = SETUP[projectId];
  if (!k) return '';
  return k.items.map((i) => `${i.label}: ${i.steps.join(' ')}${i.link ? ` (${i.link.label}: ${i.link.url})` : ''}`).join('\n');
}
