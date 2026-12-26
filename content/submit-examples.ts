// Exact example files for each project's weekly GitHub folder, shown in the submit box ("Step 5").
// One list per week (index 0 = Week 1). Matches each milestone's deliverable in projects.ts.
// For vlsi-rtl-to-gds the paths are repo paths (Tiny Tapeout template), not a weekN folder.

export const SUBMIT_EXAMPLES: Record<string, string[][]> = {
  // ---------------- ML ----------------
  'ml-house-price': [
    ['eda.ipynb (data loading, cleaning, plots)', 'plots/ (price distribution, correlations)', 'README.md (your observations)'],
    ['train_baseline.py or baseline.ipynb (prints the RMSE)', 'README.md (baseline RMSE + what you did)'],
    ['compare_models.ipynb', 'results.md or results.csv (cross-validated RMSE table)', 'model.joblib (saved best model)', 'README.md'],
    ['app.py (Streamlit app)', 'requirements.txt', 'README.md (live app link + demo video link)'],
  ],
  'ml-digit-recognizer': [
    ['explore.ipynb (image grid + baseline accuracy)', 'README.md'],
    ['train.py or train.ipynb', 'accuracy_curve.png', 'model.pt (saved weights)', 'README.md'],
    ['confusion_matrix.png', 'errors.png (wrongly classified digits)', 'augmentation.md (before/after accuracy)', 'README.md'],
    ['app.py (Gradio or Streamlit)', 'requirements.txt', 'README.md (live demo link + demo video link)'],
  ],
  'ml-notes-chatbot': [
    ['chunk.py', 'chunks.json (chunks with source metadata)', 'README.md'],
    ['retrieve.py', 'hit_rate.md (embeddings vs TF-IDF table)', 'README.md'],
    ['answer.py', 'eval.md (evaluation table)', 'README.md'],
    ['app.py (Streamlit)', 'requirements.txt', '.env.example (never your real key)', 'README.md (live app + demo video link)'],
  ],
  'ml-gate-delay': [
    ['liberty_notes.ipynb (one delay-table plot)', 'README.md (how liberty delay tables work)'],
    ['parse_liberty.py', 'dataset.csv (thousands of rows)', 'README.md'],
    ['train_models.ipynb', 'comparison.md (model error table)', 'error_plots.png', 'README.md'],
    ['report.pdf', 'README.md (results + demo video link)'],
  ],
  'ml-yolo-detector': [
    ['data.yaml', 'dataset link or sample images/', 'README.md (data card + train/val/test counts)'],
    ['train.ipynb', 'metrics.md (mAP, precision, recall)', 'predictions/ (sample result images)', 'README.md'],
    ['error_analysis.md', 'before_after.png', 'README.md'],
    ['app.py (Gradio)', 'requirements.txt', 'README.md (demo link + demo video link)'],
  ],
  'ml-transformer-classifier': [
    ['explore.ipynb (data exploration + baseline)', 'README.md (baseline results)'],
    ['finetune.ipynb', 'results.md (fine-tuned vs baseline table)', 'README.md'],
    ['error_analysis.md (before/after table)', 'README.md'],
    ['app.py (Gradio)', 'README.md (Hugging Face model page link + demo link)'],
  ],

  // ---------------- VLSI ----------------
  'vlsi-alu': [
    ['full_adder.v', 'adder4.v', 'tb_adder4.v', 'waveform.png', 'README.md (carry propagation)'],
    ['alu.v', 'block_diagram.png', 'README.md'],
    ['tb_alu.v (self-checking)', 'sim_log.txt (shows PASS for all cases)', 'README.md'],
    ['synth_report.txt (from Yosys stat)', 'README.md (results + demo video link)'],
  ],
  'vlsi-traffic-fsm': [
    ['state_diagram.png', 'README.md (state diagram + state table)'],
    ['traffic_fsm.v', 'waveform.png (one full light cycle)', 'README.md'],
    ['tb_traffic_fsm.v (button scenarios + safety check)', 'sim_log.txt', 'README.md'],
    ['README.md (how to change timings + demo video link)'],
  ],
  'vlsi-uart-tx': [
    ['frame_diagram.png', 'README.md (frame diagram + baud divider calculation)'],
    ['baud_gen.v', 'tb_baud_gen.v', 'waveform.png (measured period)', 'README.md'],
    ['uart_tx.v', 'tb_uart_tx.v', 'sim_log.txt (prints the received string)', 'README.md'],
    ['README.md (results + demo video link)'],
  ],
  'vlsi-mini-cpu': [
    ['isa.md (instruction table + encoding)', 'datapath.png', 'program.asm (hand-written program)', 'README.md'],
    ['alu.v, regfile.v, control.v … (one file per block)', 'tb_*.v (unit tests)', 'sim_log.txt (passing tests)', 'README.md'],
    ['cpu_top.v', 'tb_cpu.v', 'sim_log.txt or waveform.png (program running correctly)', 'README.md'],
    ['assembler.py', 'README.md (results + demo video link)'],
  ],
  'vlsi-async-fifo': [
    ['sync_fifo.v', 'tb_sync_fifo.v', 'waveform.png', 'README.md'],
    ['synchronizer.v', 'gray.v', 'tb_*.v', 'block_diagram.png', 'README.md'],
    ['async_fifo.v', 'tb_async_fifo.v', 'waveform.png (two clocks)', 'README.md'],
    ['verification_log.txt', 'synth_report.txt', 'README.md (demo video link)'],
  ],
  'vlsi-riscv-core': [
    ['regfile.v', 'alu.v', 'imm_gen.v', 'tb_regfile.v, tb_alu.v, tb_imm_gen.v', 'sim_log.txt', 'README.md'],
    ['decoder.v / control.v', 'tb_control.v', 'control_table.md', 'README.md'],
    ['core_top.v', 'programs/ (at least 3 .s or .hex programs)', 'waveform.png', 'sim_log.txt', 'README.md'],
    ['comparison.md (your results vs RARS)', 'synth_report.txt', 'README.md (demo video link)'],
  ],
  'vlsi-apb-verification': [
    ['apb_slave.sv', 'register_map.md', 'verification_plan.md', 'log.txt', 'waveform.png (write then read)', 'README.md (EDA Playground link)'],
    ['testbench files (.sv)', 'log.txt (every check + final PASS and error count)', 'README.md'],
    ['logs/ (random-test logs: coverage % and errors per seed)', 'assertions.md', 'bug_found.md', 'README.md'],
    ['uvm/ (UVM bench .sv files)', 'pass_log.txt and fail_log.txt', 'verification_report.md', 'README.md (EDA Playground links + demo video link)'],
  ],
  'vlsi-rtl-to-gds': [
    ['src/project.v (top module tt_um_…)', 'test/ (cocotb tests)', 'info.yaml (filled in)', 'docs/week1.md', 'green "test" run in the Actions tab'],
    ['docs/week2.md (reports table + layout screenshots + flow explanation)', 'green "gds" and "precheck" runs in Actions'],
    ['docs/week3.md (timing table + critical path + before/after numbers)', 'green "gds" run at your final clock'],
    ['docs/week4.md (sign-off write-up)', 'README.md (GDS artefact link + demo video link)'],
  ],

  // ---------------- Robotics ----------------
  'rob-line-follower': [
    ['sketch.ino (motor + sensor test)', 'wiring.png (or Tinkercad link in README)', 'README.md (video link of motors + sensor readings)'],
    ['sketch.ino (line following)', 'README.md (video link of a full lap)'],
    ['sketch.ino (PID)', 'tuning.md (Kp/Ki/Kd table)', 'README.md (comparison video link)'],
    ['README.md (results + demo video link)'],
  ],
  'rob-obstacle-rover': [
    ['sketch.ino (ultrasonic test)', 'accuracy.md (measured vs real distance table)', 'README.md'],
    ['sketch.ino (servo scan)', 'README.md (video link of the scan with printed distances)'],
    ['sketch.ino (autonomous driving)', 'state_diagram.png', 'README.md (driving video link)'],
    ['test_log.md', 'README.md (demo video link)'],
  ],
  'rob-ros2-turtle': [
    ['your_package/ (ROS 2 package with the publisher node .py)', 'package.xml and setup.py', 'README.md (screen recording link)'],
    ['go_to_goal.py (node)', 'README.md (recording link)'],
    ['service + parameter node .py files', 'params.yaml', 'README.md (drawing recording link)'],
    ['launch/ (launch file)', 'README.md (demo video link)'],
  ],
  'rob-2link-arm': [
    ['fk.py', 'workspace.png', 'README.md'],
    ['ik.py', 'test_ik.py', 'README.md'],
    ['animate.py', 'arm.gif (or video link in README)', 'README.md'],
    ['README.md (results + demo video link)'],
  ],
  'rob-ros2-navigation': [
    ['setup_notes.md', 'rqt_graph.png', 'README.md (teleop video link)'],
    ['maps/ (my_map.yaml + my_map.pgm)', 'README.md (mapping video link)'],
    ['waypoints.py (node)', 'README.md (navigation video link)'],
    ['worlds/, maps/, params/ folders', 'README.md (demo video link)'],
  ],
  'rob-self-balancing': [
    ['sim.py', 'open_loop_fall.png', 'README.md'],
    ['fusion.py (complementary/Kalman filter)', 'fusion_comparison.png', 'README.md'],
    ['controller.py (PID/LQR)', 'tuning_log.md', 'response.png', 'README.md'],
    ['plots/', 'README.md (demo video link)'],
  ],

  // ---------------- Embedded ----------------
  'emb-temp-logger': [
    ['sketch.ino', 'diagram.json (from Wokwi) or wiring.png', 'serial_output.png', 'README.md (Wokwi link)'],
    ['sketch.ino (logger)', 'sample_data.csv', 'README.md'],
    ['sketch.ino (web dashboard)', 'dashboard.png (on a phone)', 'README.md'],
    ['README.md (demo video link)'],
  ],
  'emb-led-matrix': [
    ['sketch.ino', 'diagram.json or test_patterns.png', 'README.md (Wokwi link)'],
    ['sketch.ino', 'font.h (font table)', 'README.md (video link cycling characters)'],
    ['sketch.ino (scrolling text)', 'README.md (scrolling video link)'],
    ['README.md (demo video link)'],
  ],
  'emb-iot-mqtt': [
    ['README.md (how MQTT works)', 'client_screenshots.png'],
    ['sketch.ino (device code)', 'broker.png (incoming data)', 'README.md (Wokwi link)'],
    ['sketch.ino', 'dashboard files (Node-RED flow .json or web page)', 'README.md (video link: live data + remote LED)'],
    ['secrets.example.h (never your real password)', 'README.md (demo video link)'],
  ],
  'emb-smart-lock': [
    ['sketch.ino', 'diagram.json or wiring.png', 'README.md (Wokwi link)'],
    ['sketch.ino (state machine)', 'state_diagram.png', 'README.md (working lock video link)'],
    ['sketch.ino (lockout + PIN change)', 'README.md (video link)'],
    ['test_checklist.md', 'README.md (demo video link)'],
  ],
  'emb-freertos-hub': [
    ['main.cpp or sketch.ino (3 tasks)', 'timing_log.txt', 'task_diagram.png', 'README.md'],
    ['main.cpp', 'sync_notes.md (queue, mutex, semaphore write-up)', 'README.md'],
    ['main.cpp (logging + MQTT)', 'mqtt_data.png', 'README.md'],
    ['soak_test.md (results)', 'README.md (demo video link)'],
  ],
  'emb-stm32-baremetal': [
    ['src/main.c (bare-metal blink)', 'registers.md (register table)', 'README.md'],
    ['src/uart.c + uart.h', 'src/ringbuf.c', 'terminal.png', 'README.md'],
    ['src/i2c.c + i2c.h', 'sensor_log.txt', 'README.md'],
    ['src/ (all drivers + shell)', 'docs/', 'README.md (demo video link)'],
  ],

  // ---------------- EV ----------------
  'ev-range-model': [
    ['forces.ipynb', 'parameters.md (table)', 'plots/', 'README.md'],
    ['drive_cycle.ipynb', 'plots/', 'README.md'],
    ['range_results.md (table vs claimed range)', 'README.md'],
    ['sensitivity.png', 'README.md (demo video link)'],
  ],
  'ev-battery-pack': [
    ['sizing.ipynb (chosen series/parallel config)', 'README.md'],
    ['cell_model.py', 'discharge.png', 'README.md'],
    ['fit_params.ipynb', 'comparison.png', 'README.md (error metric)'],
    ['plots/', 'README.md (demo video link)'],
  ],
  'ev-soc-ekf': [
    ['coulomb_counting.ipynb', 'error.png', 'README.md'],
    ['model.py (state-space)', 'validation.png', 'README.md'],
    ['ekf.py', 'convergence.png', 'comparison.md (table)', 'README.md'],
    ['README.md (results + demo video link)'],
  ],
  'ev-bms-prototype': [
    ['sketch.ino (reads 4 cells + temperature)', 'diagram.json or wiring.png', 'README.md (Wokwi link)'],
    ['sketch.ino (states + faults)', 'state_diagram.png', 'fault_tests.md (table)', 'README.md'],
    ['sketch.ino (balancing + SOC)', 'logs.csv', 'plots.png', 'README.md'],
    ['decoder.py', 'messages.md (message table)', 'README.md (demo video link)'],
  ],
  'ev-foc-motor': [
    ['motor_model.py', 'open_loop.png', 'README.md'],
    ['current_loop.py', 'design_notes.md', 'step_response.png', 'README.md'],
    ['foc_sim.py', 'speed_load.png', 'README.md'],
    ['comparison.png', 'README.md (demo video link)'],
  ],
  'ev-charger-buck': [
    ['design.ipynb (spec, calculations, chosen parts)', 'README.md'],
    ['buck.asc (LTspice file)', 'waveforms.png', 'calc_vs_sim.md (table)', 'README.md'],
    ['buck_cccv.asc', 'cccv_profile.png', 'README.md'],
    ['efficiency.png', 'README.md (demo video link)'],
  ],
};

/** Fallback when a project has no specific list. */
export const TRACK_EXAMPLES: Record<string, string[]> = {
  ml: ['notebook.ipynb (or .py)', 'a saved plot/output screenshot', 'README.md'],
  vlsi: ['design.v (or .sv / .vhd)', 'tb_design.v (testbench)', 'sim_log.txt or waveform.png', 'README.md'],
  robotics: ['controller code (.py / .ino)', 'README.md (video link of it running)'],
  embedded: ['sketch.ino (or main.c)', 'diagram.json (Wokwi) or wiring.png', 'README.md'],
  ev: ['model.py (or .m / .asc)', 'a result plot (PNG)', 'README.md'],
};

export function submitExample(projectId: string | undefined, track: string | undefined, week: number): string[] | null {
  const own = projectId ? SUBMIT_EXAMPLES[projectId]?.[week] : undefined;
  return own ?? (track ? TRACK_EXAMPLES[track] ?? null : null);
}
