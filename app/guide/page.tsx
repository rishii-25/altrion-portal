import Link from 'next/link';
import Shell from '@/components/Shell';
import { requireProfile } from '@/lib/session';
import { CAREERS } from '@/content/careers';
import { getProject, TRACKS, type TrackId } from '@/content/projects';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Guide · Altrion' };

const SECTIONS = [
  { id: 'github', title: 'Submit your work on GitHub' },
  { id: 'colab', title: 'Google Colab (ML and EV tracks)' },
  { id: 'verilog', title: 'Run Verilog (VLSI track)' },
  { id: 'wokwi', title: 'Wokwi: ESP32, Arduino and STM32 in the browser' },
  { id: 'tinkercad', title: 'Tinkercad Circuits: Arduino with motors' },
  { id: 'no-board', title: 'No board? Stand-in parts' },
  { id: 'ros2', title: 'Get ROS 2 running (Robotics track)' },
  { id: 'spice', title: 'LTspice circuit simulation (EV track)' },
  { id: 'tutor-key', title: 'Connect the AI tutor (Gemini key)' },
  { id: 'tutor', title: 'Get the most from the AI tutor' },
  { id: 'careers', title: 'Where your track leads: roles and next steps' },
];

function Code({ children }: { children: string }) {
  return (
    <pre className="guide-code">
      <code>{children}</code>
    </pre>
  );
}

export default async function GuidePage() {
  const profile = await requireProfile();
  const mine = profile.track as TrackId | null;
  const tracks = (Object.keys(CAREERS) as TrackId[]).sort((a, b) => (a === mine ? -1 : b === mine ? 1 : 0));

  return (
    <Shell profile={profile} active="/guide">
      <div className="guide">
        <header className="page-head" style={{ display: 'block' }}>
          <h1>Altrion guide</h1>
          <p className="muted" style={{ marginTop: 8, maxWidth: '68ch' }}>
            Everything you need around your project: how to put work on GitHub and submit it, and how to use free simulators when you don’t have a board.
            Stuck on a step? Ask the AI tutor on your project page, for example “How do I upload my Colab notebook to GitHub?”
          </p>
          <p style={{ marginTop: 8 }}><a href="/altrion-student-guide.pdf" target="_blank" rel="noreferrer">Download the student guide (PDF)</a>: sign-in, AI tutor key and weekly submission, with screenshots.</p>
        </header>

        <nav className="guide-toc card" aria-label="On this page">
          <p className="small muted" style={{ marginBottom: 8 }}>On this page</p>
          <ol>
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        {/* ---------------- GitHub ---------------- */}
        <section id="github" className="card guide-sec">
          <h2>Submit your work on GitHub</h2>
          <p>Every milestone is submitted as a GitHub link, so your mentor can see your actual code. You don’t need to install anything: the website is enough.</p>

          <h3>1. Create your account and repository (once)</h3>
          <ol className="steps-list">
            <li>Go to <a href="https://github.com/signup" target="_blank" rel="noreferrer">github.com/signup</a> and create a free account. Pick a professional username; it will be on your resume.</li>
            <li>Click <b>+</b> (top right) → <b>New repository</b>.</li>
            <li>Name it after your project, for example <code>house-price-predictor</code> or <code>riscv-core</code>.</li>
            <li>Choose <b>Public</b>, tick <b>Add a README file</b>, then click <b>Create repository</b>.</li>
          </ol>

          <h3>2. Upload your files each week (no Git needed)</h3>
          <ol className="steps-list">
            <li>Make a folder on your laptop for the week, for example <code>week1</code>, and put your code, notebook, screenshots and waveforms in it.</li>
            <li>Open your repository on GitHub → <b>Add file</b> → <b>Upload files</b>.</li>
            <li>Drag the whole <code>week1</code> folder in (Chrome and Edge keep folders). Each upload takes up to 100 files, each under 25 MB.</li>
            <li>Write a short message like <code>Week 1: data exploration</code> and click <b>Commit changes</b>.</li>
          </ol>
          <p className="small muted">If an upload hangs on “Processing your files”, open the repo in a new tab: it often finished anyway. If not, upload fewer files at a time.</p>

          <h3>3. Where your files come from</h3>
          <ul className="steps-list">
            <li><b>Google Colab:</b> File → <b>Save a copy in GitHub</b> (choose your repo), or File → Download → <code>.ipynb</code> and upload it.</li>
            <li><b>EDA Playground:</b> copy your design and testbench into <code>design.v</code> and <code>tb.v</code> files, add a waveform screenshot, and upload. Also paste your saved EDA Playground link in the README.</li>
            <li><b>Wokwi:</b> sign in, save the project and copy its share link into your README. Use the menu to download the project files (sketch and <code>diagram.json</code>) and upload them.</li>
            <li><b>Tinkercad:</b> copy the code into a <code>.ino</code> file, take a screenshot of the circuit, and put the share link in your README.</li>
          </ul>

          <h3>4. Copy the right link and submit</h3>
          <ol className="steps-list">
            <li>Open the folder for this week in your repo, for example <code>github.com/your-name/house-price-predictor/tree/main/week1</code>.</li>
            <li>Copy the address from the browser bar.</li>
            <li>On <b>My project</b>, paste it into <b>GitHub link</b>, write what you did and learned (be specific), and click <b>Submit milestone</b>.</li>
          </ol>
          <p>You’ll get an email when your mentor reviews it. If they ask for changes, update the files on GitHub and submit again.</p>

          <h3>5. A README your mentor (and recruiters) will like</h3>
          <Code>{`# Project name
One line: what it does.

## Week 1: <milestone title>
- What I built:
- How to run it:   (commands, or the Colab / EDA Playground / Wokwi link)
- Results:         (numbers, screenshot or waveform)
- What was hard and how I fixed it:

## Tools
Python, pandas ... / Verilog, Icarus, GTKWave ... / ESP32, Wokwi ...`}</Code>
          <p className="small muted">Formatting help: <a href="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax" target="_blank" rel="noreferrer">GitHub Markdown basics</a>.</p>

          <details className="guide-more">
            <summary>Prefer Git commands or GitHub Desktop? (optional)</summary>
            <p>Install <a href="https://git-scm.com/downloads" target="_blank" rel="noreferrer">Git</a> or <a href="https://desktop.github.com" target="_blank" rel="noreferrer">GitHub Desktop</a>. With Git, in your project folder:</p>
            <Code>{`git clone https://github.com/your-name/your-project.git
cd your-project
# copy your files in, then:
git add .
git commit -m "Week 1: data exploration"
git push`}</Code>
            <p className="small muted">Free book: <a href="https://git-scm.com/book/en/v2" target="_blank" rel="noreferrer">Pro Git</a>.</p>
          </details>

          <p className="alert info small" style={{ marginTop: 14 }}>
            Stuck with GitHub? Ask the tutor or any AI assistant for the exact clicks, for example “How do I upload a folder to my GitHub repo?”. Use AI for tools and errors, but make sure you understand your project code: your mentor will ask you to explain it.
          </p>
        </section>

        {/* ---------------- Colab ---------------- */}
        <section id="colab" className="card guide-sec">
          <h2>Google Colab (ML and EV tracks)</h2>
          <p>Free Python notebooks in the browser, with a free GPU. Nothing to install.</p>
          <ol className="steps-list">
            <li>Open <a href="https://colab.research.google.com" target="_blank" rel="noreferrer">colab.research.google.com</a> and sign in with Google → <b>New notebook</b>.</li>
            <li>For deep learning (YOLO, transformers, CNNs): <b>Runtime → Change runtime type → T4 GPU</b>.</li>
            <li>Install extra libraries in a cell, then run it:</li>
          </ol>
          <Code>{`!pip install ultralytics      # or: transformers datasets gradio streamlit ...`}</Code>
          <ol className="steps-list" start={4}>
            <li>Get data in: drag files into the <b>Files</b> panel on the left (they are deleted when the session ends), or keep them in Google Drive:</li>
          </ol>
          <Code>{`from google.colab import drive
drive.mount('/content/drive')   # your files are now in /content/drive/MyDrive`}</Code>
          <p className="small muted">Save often: <b>File → Save a copy in GitHub</b> keeps your notebook in your repo.</p>
        </section>

        {/* ---------------- Verilog ---------------- */}
        <section id="verilog" className="card guide-sec">
          <h2>Run Verilog (VLSI track)</h2>
          <h3>Option A: EDA Playground (browser, easiest)</h3>
          <ol className="steps-list">
            <li>Open <a href="https://www.edaplayground.com" target="_blank" rel="noreferrer">edaplayground.com</a> and log in (needed to run simulations).</li>
            <li>Put your design in the right pane (<code>design.sv</code>) and your testbench in the left pane (<code>testbench.sv</code>). Plain Verilog is fine in <code>.sv</code> files.</li>
            <li>Under <b>Tools &amp; Simulators</b>, choose <b>Icarus Verilog</b> and tick <b>Open EPWave after run</b>.</li>
            <li>Make sure your testbench writes a waveform file:</li>
          </ol>
          <Code>{`initial begin
  $dumpfile("dump.vcd");
  $dumpvars(0, tb);   // tb = your testbench module name
end`}</Code>
          <ol className="steps-list" start={5}>
            <li>Click <b>Run</b>. The log shows your <code>$display</code> output and the waveform opens. Click <b>Save</b> to get a link for your README.</li>
          </ol>

          <h3>Option B: on your laptop (Icarus + GTKWave)</h3>
          <ul className="steps-list">
            <li><b>Windows:</b> install from <a href="http://bleyer.org/icarus/" target="_blank" rel="noreferrer">bleyer.org/icarus</a> (tick the GTKWave option and “add to PATH”).</li>
            <li><b>Ubuntu/WSL:</b> <code>sudo apt install iverilog gtkwave</code></li>
            <li><b>Mac:</b> <code>brew install icarus-verilog</code>; if GTKWave won’t install, view waveforms in EDA Playground.</li>
          </ul>
          <Code>{`iverilog -o sim tb.v design.v    # compile design + testbench
vvp sim                          # run (creates dump.vcd)
gtkwave dump.vcd                 # view waveforms
yosys -p "read_verilog design.v; synth -top your_top; stat"   # synthesis report`}</Code>

          <h3>SystemVerilog classes and UVM (APB verification project)</h3>
          <p>Icarus Verilog can’t run classes, randomization, covergroups or UVM. In EDA Playground choose <b>Aldec Riviera Pro</b> (free with a Google login), and from Week 4 set <b>UVM / OVM</b> to <b>UVM 1.2</b>. Pick the test with <code>+UVM_TESTNAME=your_test</code> in Run Options.</p>

          <h3>RTL to GDS (SKY130 layout project)</h3>
          <p>Start from the <a href="https://github.com/TinyTapeout/ttsky-verilog-template" target="_blank" rel="noreferrer">Tiny Tapeout Verilog template</a>. Every push runs your cocotb tests and builds the layout in GitHub Actions, so you don’t install the heavy tools. Open the <b>gds</b> run in the Actions tab for cell usage, utilisation, warnings and the 3D viewer.</p>
        </section>

        {/* ---------------- Wokwi ---------------- */}
        <section id="wokwi" className="card guide-sec">
          <h2>Wokwi: ESP32, Arduino and STM32 in the browser</h2>
          <p>Wokwi simulates the board, sensors, displays and even Wi-Fi, so the Embedded and EV BMS projects can be done fully without hardware.</p>
          <ol className="steps-list">
            <li>Open <a href="https://wokwi.com" target="_blank" rel="noreferrer">wokwi.com</a> and sign in (so you can save) → start a new project and pick <b>ESP32</b> or <b>Arduino Uno</b>.</li>
            <li>Click the blue <b>+</b> on the diagram to add parts: DHT22, HC-SR04, servo, potentiometer, push button, LCD 16×2 (I2C), 4×4 keypad, MAX7219 LED matrix, MPU6050 and more.</li>
            <li>Wire parts by clicking one pin and then another. Hover a pin to see its name.</li>
            <li>Write your code in <code>sketch.ino</code>. Add libraries from the <b>Library Manager</b> tab.</li>
            <li>Press the green <b>▶</b> to run. The <b>Serial Monitor</b> shows your prints. Click sensors while running to change their values (temperature, distance).</li>
            <li>Wi-Fi works: connect to the network <code>Wokwi-GUEST</code> with an empty password.</li>
            <li>Save, then copy the project link into your README. Download the files from the menu to upload to GitHub.</li>
          </ol>
          <Code>{`WiFi.begin("Wokwi-GUEST", "");   // ESP32 Wi-Fi inside Wokwi`}</Code>
          <p className="small muted">Parts and wiring reference: <a href="https://docs.wokwi.com" target="_blank" rel="noreferrer">docs.wokwi.com</a>.</p>
        </section>

        {/* ---------------- Tinkercad ---------------- */}
        <section id="tinkercad" className="card guide-sec">
          <h2>Tinkercad Circuits: Arduino with motors</h2>
          <p>Good for robots: it has DC motors, an L293D motor driver, servos, an ultrasonic distance sensor, potentiometers and buttons.</p>
          <ol className="steps-list">
            <li>Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noreferrer">tinkercad.com/circuits</a>, sign in, and click <b>Create → Circuit</b>.</li>
            <li>Drag an <b>Arduino Uno</b> and a <b>breadboard</b> onto the canvas, then add your parts from the components list.</li>
            <li>Drag from pin to pin to make wires. Click a wire to change its colour (red for power, black for ground).</li>
            <li>Click <b>Code → Text</b> and write normal Arduino code.</li>
            <li>Click <b>Start Simulation</b>. Open the <b>Serial Monitor</b> at the bottom of the code panel to see prints.</li>
            <li>Share: <b>Share → Invite people / copy link</b>, and add the link plus a screenshot to your README.</li>
          </ol>
          <p className="small muted">Tutorials: <a href="https://www.tinkercad.com/learn/circuits" target="_blank" rel="noreferrer">Tinkercad learn circuits</a>.</p>
        </section>

        {/* ---------------- No board ---------------- */}
        <section id="no-board" className="card guide-sec">
          <h2>No board? Stand-in parts</h2>
          <p>If a simulator doesn’t have your exact sensor, replace it with a part that behaves the same way. Your logic stays the same, and mentors accept it when you explain it in the README.</p>
          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table>
              <thead>
                <tr><th>Real part</th><th>Use in simulation</th><th>Why it works</th></tr>
              </thead>
              <tbody>
                <tr><td>IR line sensors (line follower)</td><td>Push buttons or slide switches</td><td>Each gives a 0/1 “black or white” reading</td></tr>
                <tr><td>Analog sensors, battery cells, thermistors</td><td>Potentiometers</td><td>Turning the knob sweeps the voltage your code reads</td></tr>
                <tr><td>Motors (direction and speed)</td><td>DC motor part, or two LEDs per motor</td><td>LED brightness shows PWM; which LED is on shows direction</td></tr>
                <tr><td>Real track or room</td><td>A written test table of sensor inputs</td><td>Shows your decisions for each situation</td></tr>
                <tr><td>Relay or contactor (BMS)</td><td>An LED</td><td>On = closed, off = open</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>Write in your README: “Simulated in Wokwi/Tinkercad; IR sensors replaced by buttons because…”. That is good engineering practice, not a shortcut.</p>
        </section>

        {/* ---------------- ROS 2 ---------------- */}
        <section id="ros2" className="card guide-sec">
          <h2>Get ROS 2 running (Robotics track)</h2>
          <p>ROS 2 runs on Ubuntu Linux. Pick one option:</p>
          <ul className="steps-list">
            <li><b>Windows 10/11:</b> install WSL with Ubuntu 24.04 (PowerShell as admin), restart, then follow the ROS 2 Jazzy install for Ubuntu inside it. On Windows 11, windows like turtlesim and RViz open normally.</li>
            <li><b>Ubuntu 24.04 (dual boot or native):</b> follow the official ROS 2 Jazzy install guide.</li>
            <li><b>Low-spec laptop:</b> use <a href="https://www.theconstruct.ai" target="_blank" rel="noreferrer">The Construct</a> to run ROS in the browser.</li>
          </ul>
          <Code>{`wsl --install -d Ubuntu-24.04          # Windows PowerShell (admin), then restart`}</Code>
          <p>Install guide: <a href="https://docs.ros.org/en/jazzy/Installation.html" target="_blank" rel="noreferrer">docs.ros.org ROS 2 installation</a>. Then test it with two terminals:</p>
          <Code>{`source /opt/ros/jazzy/setup.bash        # in every new terminal (or add it to ~/.bashrc)
ros2 run turtlesim turtlesim_node        # terminal 1
ros2 run turtlesim turtle_teleop_key     # terminal 2: drive with arrow keys
ros2 topic list                          # see what is being published`}</Code>
          <p className="small muted">Tutorials: <a href="https://docs.ros.org/en/jazzy/Tutorials.html" target="_blank" rel="noreferrer">ROS 2 tutorials</a>. The Nav2 project needs 8 GB RAM or more; on smaller laptops, use The Construct.</p>
        </section>

        {/* ---------------- SPICE ---------------- */}
        <section id="spice" className="card guide-sec">
          <h2>LTspice circuit simulation (EV track)</h2>
          <ol className="steps-list">
            <li>Install <a href="https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html" target="_blank" rel="noreferrer">LTspice</a> (Windows/Mac). On Linux, use <a href="https://ngspice.sourceforge.io" target="_blank" rel="noreferrer">ngspice</a> (also built into KiCad).</li>
            <li><b>File → New Schematic</b>. Press <b>P</b> (or the component button) to place parts: <code>voltage</code>, <code>nmos</code>, <code>ind</code>, <code>cap</code>, <code>res</code>, <code>diode</code>. Press <b>G</b> for ground and <b>W</b> to draw wires.</li>
            <li>Right-click the gate source and set <b>PULSE</b> (for example 0 10 0 10n 10n 4u 10u gives a 100 kHz, 40% duty switch signal).</li>
            <li><b>Simulate → Edit Simulation Cmd → Transient</b>, for example <code>.tran 0 2m 1m</code> (show from 1 ms to 2 ms after start-up).</li>
            <li>Click <b>Run</b>, then click any wire to plot its voltage or any part to plot its current.</li>
          </ol>
          <p className="small muted">Put the <code>.asc</code> file and plot screenshots in your GitHub repo.</p>
        </section>

        {/* ---------------- Tutor ---------------- */}
        <section id="tutor-key" className="card guide-sec">
          <h2>Connect the AI tutor (Gemini key)</h2>
          <p className="muted">The tutor runs on your own free Google Gemini key. You do this once; it takes about 2 minutes and needs no card.</p>
          <ol className="steps-list">
            <li>
              Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com/apikey</a> on a laptop or phone and sign in with your Google account. Accept the terms if it asks.
            </li>
            <li>Click <b>Create API key</b>. If it asks for a project, pick the default one or click to create a new one.</li>
            <li>Your key appears (it usually starts with <code>AIza</code>). Click the copy button next to it.</li>
            <li>In the portal, open your project: the tutor panel shows a box saying “Your Gemini API key”. Paste the key there and click <b>Connect key</b>. (You can also do it in <Link href="/settings#tutor-key">Settings</Link>.)</li>
            <li>When it says <b>Connected</b>, ask your first question.</li>
          </ol>
          <ul className="steps-list">
            <li><b>“Google says this key isn’t valid”:</b> you copied part of it. Use the copy button and paste again.</li>
            <li><b>“Free limit reached”:</b> Google’s free limit resets daily. Put more into each message instead of many short ones.</li>
            <li><b>Keep it private.</b> Never post your key in WhatsApp groups or on GitHub. If it leaks, delete it in AI Studio, create a new one and paste the new one here.</li>
            <li><b>Never turn on billing</b> in that Google project, so it can’t cost you anything.</li>
            <li>Google may use free-tier chats to improve its products, so don’t paste personal details. Google’s terms ask that you’re 18 or older.</li>
          </ul>
        </section>

        <section id="tutor" className="card guide-sec">
          <h2>Get the most from the AI tutor</h2>
          <ul className="steps-list">
            <li><b>Paste the exact error</b> and the few lines of code around it. You’ll get the cause and the fix in one reply.</li>
            <li><b>Say what you tried:</b> “I tried X and got Y; I expected Z.”</li>
            <li><b>Ask for examples:</b> “Explain non-blocking assignments with a tiny example.”</li>
            <li><b>Ask for a plan:</b> “What are the steps to finish this week’s tasks?”</li>
            <li>The tutor runs on <a href="#tutor-key">your own free Gemini key</a>, which has a daily limit, so put everything in one message instead of many short ones.</li>
            <li>The tutor won’t write the whole project for you. It gives examples, fixes and skeletons so you can build it and explain it in interviews.</li>
          </ul>
          <p style={{ marginTop: 12 }}><Link className="btn btn-primary" href="/project">Back to my project</Link></p>
        </section>

        {/* ---------------- Careers ---------------- */}
        <section id="careers" className="card guide-sec">
          <h2>Where your track leads</h2>
          <p className="muted">The main job roles in each track, what they actually do, and which Altrion projects build toward them. Use the role name in your resume summary and LinkedIn headline.</p>
          {tracks.map((t) => {
            const c = CAREERS[t]!;
            const body = (
              <>
                <p>{c.intro}</p>
                <div className="career-roles">
                  {c.roles.map((r) => (
                    <div key={r.role} className="career-role">
                      <h4>{r.role}</h4>
                      <p className="small">{r.what}</p>
                      <p className="small muted"><b>Skills:</b> {r.skills.join(', ')}</p>
                      <p className="small muted"><b>Projects here:</b> {r.projects.map((id) => getProject(id)?.title).filter(Boolean).join(', ')}</p>
                    </div>
                  ))}
                </div>
                <h4 style={{ marginTop: 14 }}>What to learn next</h4>
                <ul className="steps-list">
                  {c.next.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </>
            );
            return t === mine ? (
              <div key={t} id={`career-${t}`} className="career-track">
                <h3>{TRACKS[t].name} (your track)</h3>
                {body}
              </div>
            ) : (
              <details key={t} id={`career-${t}`} className="career-track">
                <summary>{TRACKS[t].name}</summary>
                {body}
              </details>
            );
          })}
        </section>
      </div>
    </Shell>
  );
}
