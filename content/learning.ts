// What to know before each week, and where to learn it. Free resources only.
// LEARNING[projectId][weekIndex] = { prereqs, learn }. Guide anchors point to /guide sections.

export type ResKind = 'Course' | 'Video' | 'Docs' | 'Practice' | 'Tool' | 'Article' | 'Guide';
export type Res = { label: string; url: string; kind: ResKind };

export const R = {
  // ---- Altrion guides (inside the portal)
  g_github: { label: 'Altrion guide: put your work on GitHub', url: '/guide#github', kind: 'Guide' },
  g_wokwi: { label: 'Altrion guide: simulate ESP32/Arduino in Wokwi', url: '/guide#wokwi', kind: 'Guide' },
  g_tinkercad: { label: 'Altrion guide: simulate Arduino in Tinkercad', url: '/guide#tinkercad', kind: 'Guide' },
  g_verilog: { label: 'Altrion guide: run Verilog (EDA Playground or your laptop)', url: '/guide#verilog', kind: 'Guide' },
  g_colab: { label: 'Altrion guide: Google Colab setup', url: '/guide#colab', kind: 'Guide' },
  g_ros: { label: 'Altrion guide: get ROS 2 running', url: '/guide#ros2', kind: 'Guide' },
  g_spice: { label: 'Altrion guide: simulate circuits in LTspice', url: '/guide#spice', kind: 'Guide' },
  g_nohw: { label: 'Altrion guide: no board? Stand-in parts', url: '/guide#no-board', kind: 'Guide' },

  // ---- Python, data, ML
  py4e: { label: 'Python for Everybody', url: 'https://www.py4e.com', kind: 'Course' },
  colab: { label: 'Google Colab: welcome notebook', url: 'https://colab.research.google.com/notebooks/intro.ipynb', kind: 'Tool' },
  numpy: { label: 'NumPy quickstart', url: 'https://numpy.org/doc/stable/user/quickstart.html', kind: 'Docs' },
  pandas10: { label: '10 minutes to pandas', url: 'https://pandas.pydata.org/docs/user_guide/10min.html', kind: 'Docs' },
  kgl_pandas: { label: 'Kaggle Learn: Pandas', url: 'https://www.kaggle.com/learn/pandas', kind: 'Course' },
  kgl_viz: { label: 'Kaggle Learn: Data Visualization', url: 'https://www.kaggle.com/learn/data-visualization', kind: 'Course' },
  mpl: { label: 'Matplotlib quick start', url: 'https://matplotlib.org/stable/users/explain/quick_start.html', kind: 'Docs' },
  mpl_anim: { label: 'Matplotlib animation', url: 'https://matplotlib.org/stable/api/animation_api.html', kind: 'Docs' },
  kgl_ml: { label: 'Kaggle Learn: Intro to Machine Learning', url: 'https://www.kaggle.com/learn/intro-to-machine-learning', kind: 'Course' },
  kgl_iml: { label: 'Kaggle Learn: Intermediate Machine Learning', url: 'https://www.kaggle.com/learn/intermediate-machine-learning', kind: 'Course' },
  kgl_fe: { label: 'Kaggle Learn: Feature Engineering', url: 'https://www.kaggle.com/learn/feature-engineering', kind: 'Course' },
  kgl_dl: { label: 'Kaggle Learn: Intro to Deep Learning', url: 'https://www.kaggle.com/learn/intro-to-deep-learning', kind: 'Course' },
  kgl_cv: { label: 'Kaggle Learn: Computer Vision', url: 'https://www.kaggle.com/learn/computer-vision', kind: 'Course' },
  sk_start: { label: 'scikit-learn: Getting started', url: 'https://scikit-learn.org/stable/getting_started.html', kind: 'Docs' },
  sk_pipe: { label: 'scikit-learn: Pipelines', url: 'https://scikit-learn.org/stable/modules/compose.html', kind: 'Docs' },
  sk_cv: { label: 'scikit-learn: Cross-validation', url: 'https://scikit-learn.org/stable/modules/cross_validation.html', kind: 'Docs' },
  sk_eval: { label: 'scikit-learn: Metrics and scoring', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html', kind: 'Docs' },
  sk_text: { label: 'scikit-learn: Working with text data', url: 'https://scikit-learn.org/stable/tutorial/text_analytics/working_with_text_data.html', kind: 'Docs' },
  xgb: { label: 'XGBoost documentation', url: 'https://xgboost.readthedocs.io', kind: 'Docs' },
  nn_3b1b: { label: '3Blue1Brown: Neural networks', url: 'https://www.3blue1brown.com/topics/neural-networks', kind: 'Video' },
  pt_basics: { label: 'PyTorch: Learn the Basics', url: 'https://pytorch.org/tutorials/beginner/basics/intro.html', kind: 'Course' },
  pt_cnn: { label: 'PyTorch: Training a classifier', url: 'https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html', kind: 'Docs' },
  tv_tf: { label: 'torchvision: Transforms', url: 'https://pytorch.org/vision/stable/transforms.html', kind: 'Docs' },
  streamlit: { label: 'Streamlit: Get started', url: 'https://docs.streamlit.io/get-started', kind: 'Docs' },
  gradio: { label: 'Gradio quickstart', url: 'https://www.gradio.app/guides/quickstart', kind: 'Docs' },
  hf_spaces: { label: 'Hugging Face Spaces', url: 'https://huggingface.co/docs/hub/spaces', kind: 'Docs' },
  sbert: { label: 'Sentence Transformers', url: 'https://www.sbert.net', kind: 'Docs' },
  faiss: { label: 'FAISS wiki', url: 'https://github.com/facebookresearch/faiss/wiki', kind: 'Docs' },
  chroma: { label: 'Chroma docs', url: 'https://docs.trychroma.com', kind: 'Docs' },
  hf_course: { label: 'Hugging Face LLM course', url: 'https://huggingface.co/learn/llm-course', kind: 'Course' },
  hf_trf: { label: 'Hugging Face Transformers docs', url: 'https://huggingface.co/docs/transformers', kind: 'Docs' },
  hf_datasets: { label: 'Hugging Face Datasets docs', url: 'https://huggingface.co/docs/datasets', kind: 'Docs' },
  yolo_docs: { label: 'Ultralytics YOLO docs', url: 'https://docs.ultralytics.com', kind: 'Docs' },
  yolo_train: { label: 'Ultralytics: Train mode', url: 'https://docs.ultralytics.com/modes/train/', kind: 'Docs' },
  yolo_metrics: { label: 'Ultralytics: mAP, precision and recall explained', url: 'https://docs.ultralytics.com/guides/yolo-performance-metrics/', kind: 'Article' },
  yolo_export: { label: 'Ultralytics: Export mode', url: 'https://docs.ultralytics.com/modes/export/', kind: 'Docs' },
  labelstudio: { label: 'Label Studio guide', url: 'https://labelstud.io/guide/', kind: 'Docs' },
  sta_wiki: { label: 'Static timing analysis (overview)', url: 'https://en.wikipedia.org/wiki/Static_timing_analysis', kind: 'Article' },
  sky130: { label: 'SkyWater SKY130 PDK docs', url: 'https://skywater-pdk.readthedocs.io', kind: 'Docs' },

  // ---- Digital design / VLSI
  hdlbits: { label: 'HDLBits: Verilog practice problems', url: 'https://hdlbits.01xz.net/wiki/Main_Page', kind: 'Practice' },
  chipverify: { label: 'ChipVerify: Verilog tutorial', url: 'https://www.chipverify.com/verilog/verilog-tutorial', kind: 'Course' },
  cv_block: { label: 'ChipVerify: Blocking vs non-blocking', url: 'https://www.chipverify.com/verilog/verilog-blocking-non-blocking-statements', kind: 'Article' },
  asicworld: { label: 'ASIC World: Verilog tutorial', url: 'https://www.asic-world.com/verilog/veritut.html', kind: 'Course' },
  aac_digital: { label: 'All About Circuits: Digital electronics textbook', url: 'https://www.allaboutcircuits.com/textbook/digital/', kind: 'Course' },
  nand2tetris: { label: 'Nand2Tetris: build a computer from gates', url: 'https://www.nand2tetris.org', kind: 'Course' },
  edaplay: { label: 'EDA Playground', url: 'https://www.edaplayground.com', kind: 'Tool' },
  iverilog: { label: 'Icarus Verilog docs', url: 'https://steveicarus.github.io/iverilog/', kind: 'Docs' },
  gtkwave: { label: 'GTKWave', url: 'https://gtkwave.sourceforge.net', kind: 'Tool' },
  yosys: { label: 'Yosys', url: 'https://yosyshq.net/yosys/', kind: 'Tool' },
  twos_wiki: { label: "Two's complement", url: 'https://en.wikipedia.org/wiki/Two%27s_complement', kind: 'Article' },
  fsm_wiki: { label: 'Finite-state machines', url: 'https://en.wikipedia.org/wiki/Finite-state_machine', kind: 'Article' },
  uart_wiki: { label: 'How UART works', url: 'https://en.wikipedia.org/wiki/Universal_asynchronous_receiver-transmitter', kind: 'Article' },
  gray_wiki: { label: 'Gray code', url: 'https://en.wikipedia.org/wiki/Gray_code', kind: 'Article' },
  meta_wiki: { label: 'Metastability', url: 'https://en.wikipedia.org/wiki/Metastability_(electronics)', kind: 'Article' },
  cummings: { label: 'Cummings: Asynchronous FIFO design (paper)', url: 'http://www.sunburst-design.com/papers/CummingsSNUG2002SJ_FIFO1.pdf', kind: 'Article' },
  riscv_spec: { label: 'RISC-V specifications', url: 'https://riscv.org/specifications/', kind: 'Docs' },
  rars: { label: 'RARS: RISC-V assembler and simulator', url: 'https://github.com/TheThirdOne/rars', kind: 'Tool' },
  sv_tut: { label: 'ChipVerify: SystemVerilog tutorial', url: 'https://www.chipverify.com/systemverilog/systemverilog-tutorial', kind: 'Course' },
  sv_class: { label: 'ChipVerify: SystemVerilog classes', url: 'https://www.chipverify.com/systemverilog/systemverilog-class', kind: 'Article' },
  sv_rand: { label: 'ChipVerify: randomization and constraints', url: 'https://www.chipverify.com/systemverilog/systemverilog-randomization', kind: 'Article' },
  sv_cov: { label: 'ChipVerify: functional coverage', url: 'https://www.chipverify.com/systemverilog/systemverilog-functional-coverage', kind: 'Article' },
  sv_sva: { label: 'ChipVerify: SystemVerilog assertions', url: 'https://www.chipverify.com/systemverilog/systemverilog-assertions', kind: 'Article' },
  uvm_tut: { label: 'ChipVerify: UVM tutorial', url: 'https://www.chipverify.com/uvm/uvm-tutorial', kind: 'Course' },
  apb_spec: { label: 'Arm: AMBA APB specification', url: 'https://developer.arm.com/documentation/ihi0024/latest/', kind: 'Docs' },
  edap_docs: { label: 'EDA Playground documentation', url: 'https://eda-playground.readthedocs.io/en/latest/', kind: 'Docs' },
  verif_academy: { label: 'Verification Academy (free courses, sign-up)', url: 'https://verificationacademy.com', kind: 'Course' },
  tt_template: { label: 'Tiny Tapeout Verilog template', url: 'https://github.com/TinyTapeout/ttsky-verilog-template', kind: 'Tool' },
  tt_hdl: { label: 'Tiny Tapeout: HDL guide', url: 'https://tinytapeout.com/hdl/', kind: 'Guide' },
  tt_test: { label: 'Tiny Tapeout: testing with cocotb', url: 'https://tinytapeout.com/hdl/testing/', kind: 'Docs' },
  tt_gds: { label: 'Tiny Tapeout: create your GDS (reading the results)', url: 'https://tinytapeout.com/guides/workshop/create-your-gds/', kind: 'Guide' },
  tt_local: { label: 'Tiny Tapeout: harden locally (optional)', url: 'https://tinytapeout.com/guides/local-hardening/', kind: 'Guide' },
  cocotb: { label: 'cocotb documentation', url: 'https://docs.cocotb.org/en/stable/', kind: 'Docs' },
  librelane: { label: 'LibreLane: getting started', url: 'https://librelane.readthedocs.io/en/latest/getting_started/newcomers/index.html', kind: 'Docs' },
  ll_timing: { label: 'LibreLane: achieving timing closure', url: 'https://librelane.readthedocs.io/en/latest/usage/timing_closure/index.html', kind: 'Docs' },
  klayout: { label: 'KLayout (layout viewer)', url: 'https://www.klayout.de', kind: 'Tool' },

  // ---- Robotics
  arduino_docs: { label: 'Arduino documentation', url: 'https://docs.arduino.cc', kind: 'Docs' },
  arduino_ref: { label: 'Arduino language reference', url: 'https://docs.arduino.cc/language-reference/', kind: 'Docs' },
  tinkercad: { label: 'Tinkercad Circuits', url: 'https://www.tinkercad.com/circuits', kind: 'Tool' },
  tinkercad_learn: { label: 'Tinkercad: learn circuits', url: 'https://www.tinkercad.com/learn/circuits', kind: 'Course' },
  wokwi: { label: 'Wokwi simulator', url: 'https://wokwi.com', kind: 'Tool' },
  wokwi_docs: { label: 'Wokwi docs (parts and wiring)', url: 'https://docs.wokwi.com', kind: 'Docs' },
  rnt: { label: 'Random Nerd Tutorials (Arduino/ESP32 guides)', url: 'https://randomnerdtutorials.com', kind: 'Course' },
  pid_wiki: { label: 'PID controllers explained', url: 'https://en.wikipedia.org/wiki/Proportional%E2%80%93integral%E2%80%93derivative_controller', kind: 'Article' },
  ros2_tut: { label: 'ROS 2 tutorials (start here)', url: 'https://docs.ros.org/en/jazzy/Tutorials.html', kind: 'Course' },
  ros2_cli: { label: 'ROS 2: Beginner CLI tools (turtlesim, topics, services)', url: 'https://docs.ros.org/en/jazzy/Tutorials/Beginner-CLI-Tools.html', kind: 'Course' },
  ros2_client: { label: 'ROS 2: Beginner client libraries (write nodes)', url: 'https://docs.ros.org/en/jazzy/Tutorials/Beginner-Client-Libraries.html', kind: 'Course' },
  ros2_install: { label: 'ROS 2 installation', url: 'https://docs.ros.org/en/jazzy/Installation.html', kind: 'Docs' },
  construct: { label: 'The Construct: ROS in your browser', url: 'https://www.theconstruct.ai', kind: 'Tool' },
  wsl: { label: 'Install WSL (Ubuntu on Windows)', url: 'https://learn.microsoft.com/en-us/windows/wsl/install', kind: 'Docs' },
  gazebo: { label: 'Gazebo docs', url: 'https://gazebosim.org/docs', kind: 'Docs' },
  nav2: { label: 'Nav2 documentation', url: 'https://docs.nav2.org', kind: 'Docs' },
  slamtb: { label: 'SLAM Toolbox', url: 'https://github.com/SteveMacenski/slam_toolbox', kind: 'Docs' },
  tb3: { label: 'TurtleBot3 e-Manual', url: 'https://emanual.robotis.com/docs/en/platform/turtlebot3/overview/', kind: 'Docs' },
  modern_rob: { label: 'Modern Robotics (free book and videos)', url: 'http://hades.mech.northwestern.edu/index.php/Modern_Robotics', kind: 'Course' },
  ctms_pend: { label: 'Control Tutorials: inverted pendulum', url: 'https://ctms.engin.umich.edu/CTMS/index.php?example=InvertedPendulum&section=SystemModeling', kind: 'Course' },
  pybullet: { label: 'PyBullet', url: 'https://pybullet.org', kind: 'Tool' },

  // ---- Embedded
  learnc: { label: 'Learn-C.org (interactive C)', url: 'https://www.learn-c.org', kind: 'Practice' },
  esp32_arduino: { label: 'Arduino-ESP32 documentation', url: 'https://docs.espressif.com/projects/arduino-esp32/en/latest/', kind: 'Docs' },
  espidf: { label: 'ESP-IDF documentation', url: 'https://docs.espressif.com/projects/esp-idf/', kind: 'Docs' },
  freertos: { label: 'FreeRTOS', url: 'https://www.freertos.org', kind: 'Docs' },
  sf_breadboard: { label: 'SparkFun: How to use a breadboard', url: 'https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard', kind: 'Guide' },
  sf_pullup: { label: 'SparkFun: Pull-up resistors', url: 'https://learn.sparkfun.com/tutorials/pull-up-resistors', kind: 'Guide' },
  sf_divider: { label: 'SparkFun: Voltage dividers', url: 'https://learn.sparkfun.com/tutorials/voltage-dividers', kind: 'Guide' },
  sf_i2c: { label: 'SparkFun: I2C explained', url: 'https://learn.sparkfun.com/tutorials/i2c/all', kind: 'Article' },
  sf_spi: { label: 'SparkFun: SPI explained', url: 'https://learn.sparkfun.com/tutorials/serial-peripheral-interface-spi/all', kind: 'Article' },
  sf_serial: { label: 'SparkFun: Serial communication', url: 'https://learn.sparkfun.com/tutorials/serial-communication/all', kind: 'Article' },
  mqtt_start: { label: 'MQTT: Getting started', url: 'https://mqtt.org/getting-started/', kind: 'Docs' },
  nodered: { label: 'Node-RED docs', url: 'https://nodered.org/docs/', kind: 'Docs' },
  max7219: { label: 'MAX7219 datasheet (product page)', url: 'https://www.analog.com/en/products/max7219.html', kind: 'Docs' },
  baremetal: { label: 'Bare-metal programming guide (STM32)', url: 'https://github.com/cpq/bare-metal-programming-guide', kind: 'Course' },
  platformio: { label: 'PlatformIO', url: 'https://platformio.org', kind: 'Tool' },
  renode: { label: 'Renode simulator', url: 'https://renode.io', kind: 'Tool' },
  st_f103: { label: 'STM32F103 reference manual and datasheet', url: 'https://www.st.com/en/microcontrollers-microprocessors/stm32f103.html', kind: 'Docs' },

  // ---- EV
  dieselnet: { label: 'DieselNet: drive cycles (WLTC, MIDC)', url: 'https://dieselnet.com/standards/cycles/', kind: 'Docs' },
  drag_wiki: { label: 'Drag equation', url: 'https://en.wikipedia.org/wiki/Drag_equation', kind: 'Article' },
  rolling_wiki: { label: 'Rolling resistance', url: 'https://en.wikipedia.org/wiki/Rolling_resistance', kind: 'Article' },
  bu: { label: 'Battery University', url: 'https://batteryuniversity.com', kind: 'Course' },
  pybamm: { label: 'PyBaMM docs', url: 'https://docs.pybamm.org', kind: 'Docs' },
  calce: { label: 'CALCE battery data', url: 'https://calce.umd.edu/battery-data', kind: 'Docs' },
  curve_fit: { label: 'SciPy curve_fit', url: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.curve_fit.html', kind: 'Docs' },
  scipy_ode: { label: 'SciPy: solving ODEs', url: 'https://docs.scipy.org/doc/scipy/reference/integrate.html', kind: 'Docs' },
  kalman_book: { label: 'Kalman and Bayesian Filters in Python (free book)', url: 'https://github.com/rlabbe/Kalman-and-Bayesian-Filters-in-Python', kind: 'Course' },
  ekf_wiki: { label: 'Extended Kalman filter', url: 'https://en.wikipedia.org/wiki/Extended_Kalman_filter', kind: 'Article' },
  thermistor_wiki: { label: 'Thermistors and the Beta equation', url: 'https://en.wikipedia.org/wiki/Thermistor', kind: 'Article' },
  can_wiki: { label: 'CAN bus explained', url: 'https://en.wikipedia.org/wiki/CAN_bus', kind: 'Article' },
  python_can: { label: 'python-can', url: 'https://python-can.readthedocs.io', kind: 'Docs' },
  simplefoc: { label: 'SimpleFOC docs (FOC theory)', url: 'https://docs.simplefoc.com', kind: 'Docs' },
  dq_wiki: { label: 'Clarke and Park (dq0) transforms', url: 'https://en.wikipedia.org/wiki/Direct-quadrature-zero_transformation', kind: 'Article' },
  svm_wiki: { label: 'Space-vector modulation', url: 'https://en.wikipedia.org/wiki/Space_vector_modulation', kind: 'Article' },
  buck_wiki: { label: 'Buck converter', url: 'https://en.wikipedia.org/wiki/Buck_converter', kind: 'Article' },
  ltspice: { label: 'LTspice', url: 'https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html', kind: 'Tool' },
  ngspice: { label: 'ngspice', url: 'https://ngspice.sourceforge.io', kind: 'Tool' },
} satisfies Record<string, Res>;

export type ResKey = keyof typeof R;
export type WeekGuide = { prereqs: string[]; learn: ResKey[] };

const W = (prereqs: string[], learn: ResKey[]): WeekGuide => ({ prereqs, learn });

export const LEARNING: Record<string, WeekGuide[]> = {
  // ================= ML =================
  'ml-house-price': [
    W(['Python basics: variables, lists, loops, functions', 'Running cells in Google Colab or Jupyter', 'What a CSV file and a table of data are'], ['g_colab', 'py4e', 'kgl_pandas', 'kgl_viz']),
    W(['pandas basics from Week 1', 'Train/validation split: why we hide data from the model', 'What RMSE measures'], ['kgl_ml', 'sk_start', 'sk_pipe']),
    W(['Overfitting vs underfitting', 'Decision trees and random forests (idea only)', 'Cross-validation'], ['kgl_iml', 'kgl_fe', 'sk_cv']),
    W(['Saving a model with joblib', 'A Python script outside the notebook', 'A free GitHub account'], ['streamlit', 'hf_spaces', 'g_github']),
  ],
  'ml-digit-recognizer': [
    W(['Python and NumPy arrays', 'Images as grids of numbers (28×28 pixels)', 'Tensors in PyTorch'], ['g_colab', 'numpy', 'pt_basics']),
    W(['What a neural network layer does', 'Convolution and pooling (intuition)', 'Loss, optimizer and epochs'], ['nn_3b1b', 'kgl_cv', 'pt_cnn']),
    W(['Confusion matrix', 'Data augmentation'], ['sk_eval', 'tv_tf']),
    W(['Gradio interfaces', 'Saving and loading a PyTorch model'], ['gradio', 'hf_spaces', 'g_github']),
  ],
  'ml-notes-chatbot': [
    W(['Python file handling and strings', 'Reading PDF text with a library such as pypdf', 'Why we split long text into chunks'], ['g_colab', 'py4e', 'hf_course']),
    W(['Embeddings: turning text into vectors', 'Cosine similarity', 'TF-IDF keyword search'], ['sbert', 'faiss', 'chroma', 'sk_text']),
    W(['Prompting an LLM with retrieved context (RAG)', 'Keeping API keys out of code'], ['hf_course', 'hf_trf']),
    W(['Streamlit chat elements', 'Session state'], ['streamlit', 'hf_spaces', 'g_github']),
  ],
  'ml-gate-delay': [
    W(['What a logic gate and a standard cell are', 'Propagation delay, input slew and output load', 'Reading a lookup table'], ['sta_wiki', 'sky130', 'aac_digital']),
    W(['Python text parsing (regular expressions)', 'pandas DataFrames'], ['pandas10', 'kgl_pandas', 'mpl']),
    W(['Regression models and error metrics', 'Train/test splits that avoid leakage', 'Linear interpolation'], ['kgl_ml', 'sk_eval', 'xgb']),
    W(['Writing a short technical report', 'Small UI with Streamlit or Gradio'], ['streamlit', 'gradio', 'g_github']),
  ],
  'ml-yolo-detector': [
    W(['Python and Colab', 'Bounding boxes and classes', 'Train/val/test splits'], ['g_colab', 'kgl_cv', 'labelstudio']),
    W(['Transfer learning', 'IoU, precision, recall and mAP', 'Using a Colab GPU'], ['yolo_train', 'yolo_metrics', 'nn_3b1b']),
    W(['Error analysis', 'Data augmentation'], ['yolo_metrics', 'yolo_docs']),
    W(['Model export (ONNX)', 'Gradio image or webcam apps'], ['yolo_export', 'gradio', 'g_github']),
  ],
  'ml-transformer-classifier': [
    W(['pandas and train/test splits', 'Precision, recall and macro F1', 'TF-IDF'], ['sk_text', 'sk_eval', 'kgl_iml']),
    W(['Tokenizers', 'Fine-tuning a pretrained model', 'The Trainer API'], ['hf_course', 'hf_trf', 'hf_datasets']),
    W(['Learning-rate and epoch effects', 'Training vs validation loss'], ['hf_course', 'sk_eval']),
    W(['Model cards', 'Hugging Face Hub and Spaces'], ['hf_spaces', 'gradio', 'g_github']),
  ],

  // ================= VLSI =================
  'vlsi-alu': [
    W(['Binary numbers and logic gates (AND, OR, XOR)', 'How a full adder works', 'Verilog module, input, output and assign'], ['g_verilog', 'aac_digital', 'hdlbits', 'chipverify']),
    W(["Two's complement subtraction", 'case statements and always @(*)', 'Carry vs overflow flags'], ['twos_wiki', 'hdlbits', 'asicworld']),
    W(['Testbenches: initial blocks, $display, loops', 'Comparing against a reference model'], ['chipverify', 'iverilog', 'gtkwave']),
    W(['What synthesis does', 'Running Yosys commands'], ['yosys', 'g_github']),
  ],
  'vlsi-traffic-fsm': [
    W(['States, transitions and state diagrams', 'Moore vs Mealy machines'], ['fsm_wiki', 'aac_digital', 'g_verilog']),
    W(['Clocked always blocks and reset', 'Blocking vs non-blocking assignments', 'Counters and parameters'], ['cv_block', 'hdlbits', 'chipverify']),
    W(['Synchronizing an external input', 'Edge detection'], ['meta_wiki', 'hdlbits']),
    W(['Assertions-style checks in a testbench', 'Synthesis reports'], ['yosys', 'g_github']),
  ],
  'vlsi-uart-tx': [
    W(['Serial vs parallel data', 'Baud rate and clock frequency', 'Start, data and stop bits'], ['uart_wiki', 'sf_serial', 'g_verilog']),
    W(['Counters and clock dividers in Verilog', 'Parameters'], ['hdlbits', 'chipverify']),
    W(['FSMs with shift registers', 'Testbench that samples a serial line'], ['fsm_wiki', 'cv_block', 'hdlbits']),
    W(['Mid-bit sampling for a receiver', 'Loopback testing'], ['uart_wiki', 'g_github']),
  ],
  'vlsi-mini-cpu': [
    W(['How a CPU fetches and executes instructions', 'Opcodes and operands', 'Datapath vs control'], ['nand2tetris', 'aac_digital']),
    W(['Register files and memories in Verilog', '$readmemh for loading memory'], ['hdlbits', 'chipverify', 'g_verilog']),
    W(['Control units', 'Reading waveforms for PC and registers'], ['nand2tetris', 'gtkwave']),
    W(['Python string handling to build an assembler'], ['py4e', 'g_github']),
  ],
  'vlsi-async-fifo': [
    W(['Synchronous FIFOs and circular buffers', 'Read/write pointers'], ['cummings', 'chipverify', 'g_verilog']),
    W(['Clock domains and metastability', 'Two-flop synchronizers', 'Gray code'], ['meta_wiki', 'gray_wiki', 'cummings']),
    W(['Simulating two independent clocks', 'Reset synchronization'], ['cummings', 'hdlbits']),
    W(['Random stimulus with $random/$urandom', 'Scoreboard checking with a queue/array', 'Yosys synthesis'], ['chipverify', 'yosys', 'g_github']),
  ],
  'vlsi-riscv-core': [
    W(['RV32I instruction formats (R, I, S, B, U, J)', 'Sign extension', 'Register files'], ['riscv_spec', 'hdlbits', 'g_verilog']),
    W(['Decoding opcode/funct3/funct7', 'Control signal tables'], ['riscv_spec', 'nand2tetris']),
    W(['Single-cycle datapaths', 'Writing RISC-V assembly and dumping machine code in RARS'], ['rars', 'riscv_spec', 'gtkwave']),
    W(['Comparing against a reference simulator', 'Synthesis cell counts'], ['rars', 'yosys', 'g_github']),
  ],
  'vlsi-apb-verification': [
    W(['Verilog RTL and testbenches (any VLSI Beginner project level)', 'Read/write handshakes', 'What a register map is'], ['apb_spec', 'sv_tut', 'g_verilog', 'edap_docs']),
    W(['SystemVerilog classes, objects and handles', 'Interfaces, clocking blocks and virtual interfaces', 'Mailboxes and fork/join'], ['sv_class', 'sv_tut', 'verif_academy']),
    W(['rand, randc and constraint blocks', 'Covergroups, coverpoints and crosses', 'Immediate vs concurrent assertions'], ['sv_rand', 'sv_cov', 'sv_sva']),
    W(['UVM components: sequence item, sequence, driver, monitor, agent, env, test', 'UVM phases and objections', 'uvm_config_db and the factory'], ['uvm_tut', 'verif_academy', 'g_github']),
  ],
  'vlsi-rtl-to-gds': [
    W(['Synthesizable Verilog with a synchronous reset', 'Basic Python (functions, async/await is explained in cocotb docs)', 'Git basics: commit and push'], ['tt_hdl', 'tt_test', 'cocotb', 'tt_template', 'g_github']),
    W(['What synthesis, placement, clock-tree synthesis and routing do', 'Standard cells and a PDK', 'DRC and LVS in one line each'], ['tt_gds', 'librelane', 'sky130']),
    W(['Setup and hold time', 'Slack and the critical path', 'Pipelining to shorten a path'], ['sta_wiki', 'll_timing', 'librelane']),
    W(['Gate-level simulation and why X values appear', 'Writing a results-driven README'], ['tt_test', 'klayout', 'tt_local', 'g_github']),
  ],

  // ================= Robotics =================
  'rob-line-follower': [
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'Arduino basics: setup(), loop(), digitalRead, analogWrite', 'How an H-bridge motor driver works', 'Voltage dividers (how the photoresistor stand-in works)', 'No kit? Use Tinkercad with stand-in parts'], ['g_tinkercad', 'g_nohw', 'sf_divider', 'arduino_docs', 'arduino_ref']),
    W(['if/else decisions on sensor values', 'PWM speed control'], ['arduino_ref', 'tinkercad_learn']),
    W(['P, I and D terms and how to tune them'], ['pid_wiki', 'rnt']),
    W(['State machines in Arduino code', 'Buttons and debouncing'], ['arduino_ref', 'g_github']),
  ],
  'rob-obstacle-rover': [
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'How an ultrasonic sensor measures distance', 'pulseIn() and timing', 'How an H-bridge motor driver (L293D) works', 'No kit? Simulate in Tinkercad'], ['g_tinkercad', 'sf_breadboard', 'arduino_ref']),
    W(['Servo control with the Servo library', 'Arrays'], ['arduino_ref', 'rnt']),
    W(['State machines', 'millis() instead of delay()'], ['fsm_wiki', 'arduino_ref']),
    W(['Planning tests and recording results'], ['g_github']),
  ],
  'rob-ros2-turtle': [
    W(['Linux terminal basics', 'ROS 2 nodes and topics', 'Getting ROS 2 installed (Ubuntu, WSL or browser)'], ['g_ros', 'ros2_cli', 'ros2_install', 'construct']),
    W(['Python classes', 'Subscribers and callbacks', 'Proportional control'], ['ros2_client', 'pid_wiki']),
    W(['ROS 2 services and parameters'], ['ros2_cli', 'ros2_client']),
    W(['Launch files', 'rqt_graph'], ['ros2_tut', 'g_github']),
  ],
  'rob-2link-arm': [
    W(['Trigonometry: sin, cos, atan2', 'NumPy and Matplotlib plotting'], ['numpy', 'mpl', 'modern_rob']),
    W(['Law of cosines', 'Multiple IK solutions'], ['modern_rob']),
    W(['Parametric paths (line, circle)', 'Matplotlib animation'], ['mpl_anim', 'numpy']),
    W(['Matplotlib mouse events'], ['mpl', 'g_github']),
  ],
  'rob-ros2-navigation': [
    W(['ROS 2 basics: nodes, topics, TF', 'Linux terminal and launch files', 'Gazebo simulation'], ['g_ros', 'ros2_tut', 'tb3', 'gazebo']),
    W(['What SLAM and occupancy grids are'], ['slamtb', 'tb3']),
    W(['Localization, costmaps and planners', 'ROS 2 action clients in Python'], ['nav2', 'ros2_client']),
    W(['Building a Gazebo world'], ['gazebo', 'nav2', 'g_github']),
  ],
  'rob-self-balancing': [
    W(['Newton’s laws and torque', 'Numerical simulation with a time step', 'NumPy and Matplotlib'], ['ctms_pend', 'numpy', 'mpl']),
    W(['Gyroscope vs accelerometer', 'Complementary filter'], ['kalman_book', 'mpl']),
    W(['PID control and tuning', 'Overshoot and settling time'], ['pid_wiki', 'ctms_pend']),
    W(['Saturation and anti-windup', 'Optional: PyBullet or a real build'], ['pybullet', 'g_github']),
  ],

  // ================= Embedded =================
  'emb-temp-logger': [
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'Pull-up resistors (why the DHT22 data line needs one)', 'C/C++ basics for Arduino', 'Reading a sensor library', 'No board? Simulate ESP32 + DHT22 in Wokwi'], ['g_wokwi', 'sf_breadboard', 'sf_pullup', 'esp32_arduino', 'learnc', 'rnt']),
    W(['Arrays as ring buffers', 'Wi-Fi + NTP time on ESP32', 'LittleFS file system'], ['esp32_arduino', 'rnt']),
    W(['HTTP and simple HTML/JSON', 'ESP32 web server'], ['rnt', 'esp32_arduino']),
    W(['Deep sleep and wake-up timers'], ['esp32_arduino', 'g_github']),
  ],
  'emb-led-matrix': [
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'SPI basics: clock, data, chip select', 'Reading a register map from a datasheet', 'Simulate MAX7219 in Wokwi'], ['g_wokwi', 'sf_breadboard', 'sf_spi', 'max7219']),
    W(['Bytes, bits and bit-shifting in C'], ['learnc', 'arduino_ref']),
    W(['Frame buffers', 'millis() timing', 'Reading Serial input'], ['arduino_ref', 'sf_serial']),
    W(['Daisy-chaining SPI devices'], ['max7219', 'g_github']),
  ],
  'emb-iot-mqtt': [
    W(['Publish/subscribe and brokers', 'Topics and QoS', 'A desktop MQTT client'], ['mqtt_start', 'g_wokwi']),
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'Driving an LED with a resistor', 'ESP32 Wi-Fi connection', 'JSON formatting', 'Reconnect logic'], ['sf_breadboard', 'esp32_arduino', 'rnt']),
    W(['Node-RED flows or a small web page', 'Subscribing on the device'], ['nodered', 'mqtt_start']),
    W(['Username/password and TLS for MQTT'], ['mqtt_start', 'g_github']),
  ],
  'emb-smart-lock': [
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'Keypad matrix scanning', 'I2C basics for the LCD', 'Servo signal (PWM) basics', 'Simulate keypad, LCD and servo in Wokwi'], ['g_wokwi', 'sf_breadboard', 'sf_i2c', 'arduino_ref']),
    W(['State machines', 'Timers with millis()'], ['fsm_wiki', 'arduino_ref']),
    W(['EEPROM storage', 'Edge cases and lockout logic'], ['arduino_ref', 'esp32_arduino']),
    W(['Writing a test checklist'], ['g_github']),
  ],
  'emb-freertos-hub': [
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'Buttons with INPUT_PULLUP', 'Why an RTOS: tasks and priorities', 'vTaskDelay vs delay()', 'Simulate ESP32 in Wokwi'], ['freertos', 'esp32_arduino', 'g_wokwi', 'sf_pullup']),
    W(['Queues, mutexes and semaphores', 'Interrupt service routines'], ['freertos', 'espidf']),
    W(['LittleFS', 'MQTT from a task', 'Reconnect logic'], ['esp32_arduino', 'mqtt_start']),
    W(['Watchdogs and stack high-water marks'], ['espidf', 'freertos', 'g_github']),
  ],
  'emb-stm32-baremetal': [
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'C pointers and bit operations', 'Memory-mapped registers', 'Reading a reference manual'], ['baremetal', 'learnc', 'st_f103', 'sf_breadboard']),
    W(['UART and baud rate', 'Interrupts and NVIC', 'Ring buffers'], ['sf_serial', 'baremetal']),
    W(['I2C protocol', 'Sensor register maps'], ['sf_i2c', 'st_f103']),
    W(['Timer interrupts', 'Building with PlatformIO; simulating in Renode or Wokwi'], ['platformio', 'renode', 'g_github']),
  ],

  // ================= EV =================
  'ev-range-model': [
    W(['Force, power and energy (F·v, W vs Wh)', 'Python and NumPy basics'], ['rolling_wiki', 'drag_wiki', 'g_colab', 'numpy']),
    W(['Reading a CSV time series', 'Numerical derivatives'], ['dieselnet', 'pandas10', 'mpl']),
    W(['Efficiency chains', 'Regenerative braking', 'Battery kWh vs usable kWh'], ['bu']),
    W(['Sensitivity analysis', 'Tornado charts'], ['mpl', 'g_github']),
  ],
  'ev-battery-pack': [
    W(['Voltage, current, Ah and Wh', 'Series vs parallel cells', 'C-rate'], ['bu']),
    W(['Open-circuit voltage vs SOC', 'RC circuits and time constants'], ['bu', 'pybamm', 'numpy']),
    W(['Least-squares fitting'], ['curve_fit', 'calce']),
    W(['Joule heating (I²R)'], ['bu', 'g_github']),
  ],
  'ev-soc-ekf': [
    W(['State of charge and coulomb counting', 'Sensor noise and bias'], ['bu', 'calce', 'pandas10']),
    W(['State-space models', 'Jacobians (derivatives of vectors)'], ['kalman_book', 'ekf_wiki']),
    W(['Kalman filter predict/update', 'Tuning Q and R'], ['kalman_book', 'ekf_wiki']),
    W(['Testing on unseen data'], ['calce', 'g_github']),
  ],
  'ev-bms-prototype': [
    W(['Wiring basics: breadboard rails, VCC/GND and reading a pinout (see Parts & wiring)', 'Potentiometer as a voltage divider', 'ADC readings and scaling', 'Thermistors', 'Simulate ESP32 with potentiometers in Wokwi'], ['g_wokwi', 'sf_divider', 'thermistor_wiki', 'esp32_arduino']),
    W(['State machines with hysteresis', 'Fail-safe design'], ['fsm_wiki', 'bu']),
    W(['Cell balancing', 'Coulomb counting'], ['bu']),
    W(['CAN frames and signal scaling', 'Decoding serial data in Python'], ['can_wiki', 'python_can', 'g_github']),
  ],
  'ev-foc-motor': [
    W(['Ordinary differential equations', 'Motor back-EMF and torque', 'SciPy ODE solvers'], ['scipy_ode', 'simplefoc']),
    W(['Clarke and Park transforms', 'PI controller tuning'], ['dq_wiki', 'simplefoc', 'pid_wiki']),
    W(['Cascaded control loops', 'Space-vector PWM'], ['svm_wiki', 'simplefoc']),
    W(['Field weakening (idea)', 'Torque ripple'], ['simplefoc', 'g_github']),
  ],
  'ev-charger-buck': [
    W(['How a buck converter works', 'Inductor and capacitor ripple', 'Reading MOSFET datasheets'], ['buck_wiki', 'g_spice']),
    W(['Running a transient simulation in LTspice', 'Driving a high-side MOSFET (floating gate source / bootstrap)', 'Dead time and shoot-through'], ['ltspice', 'ngspice', 'g_spice']),
    W(['Feedback control', 'CC-CV charging'], ['bu', 'pid_wiki']),
    W(['Efficiency and loss breakdown'], ['ltspice', 'g_github']),
  ],
};

export function learningFor(projectId: string, week: number): { prereqs: string[]; learn: Res[] } | null {
  const g = LEARNING[projectId]?.[week];
  if (!g) return null;
  return { prereqs: g.prereqs, learn: g.learn.map((k) => R[k]) };
}
