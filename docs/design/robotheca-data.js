// Real Robotheca data (robotheca.org, 27 Oct 2026). Shared by the direction explorations.
window.RT = (function () {
  const gh = p => 'https://raw.githubusercontent.com/' + p;
  const R = {
    so101: { name: 'SO-101', type: 'Robot arm', code: 'RA', level: 'Beginner', score: 98, cost: '€226', parts: 8, by: 'TheRobotStudio', image: gh('TheRobotStudio/SO-ARM100/5f6d2b876a53a4872e405b991dd925556c9e38a4/media/SO101_Follower.webp'), desc: 'A 3D-printed arm built as a leader and follower pair, for teaching tasks by demonstration with LeRobot.' },
    lekiwi: { name: 'LeKiwi', type: 'Wheeled', code: 'WH', level: 'Intermediate', score: 95, cost: '€538', parts: 21, by: 'SIGRobotics-UIUC', image: gh('SIGRobotics-UIUC/LeKiwi/efa608d7ee5a495a4803b1d28cd0c955b4f1e033/media/lekiwi_real.jpg'), desc: 'A mobile base that carries an SO-101 arm, a Raspberry Pi 5 and cameras.' },
    sesame: { name: 'Sesame Robot', type: 'Quadruped', code: 'QD', level: 'Beginner', score: 88, cost: '$50–60', parts: 14, by: 'dorianborian', image: gh('dorianborian/sesame-robot/d106cbc8e158c982f408db421134f23273c5f51f/docs/build-guide/assets/sesame-done.png'), desc: 'A small ESP32 quadruped with an OLED face that walks, waves and dances.' },
    jpl: { name: 'JPL Open Source Rover', type: 'Wheeled', code: 'WH', level: 'Intermediate', score: 100, cost: '$1,421', parts: 112, by: 'nasa-jpl', image: gh('nasa-jpl/open-source-rover/0bea824015778922d4d7e373fbf56a112efea46d/images/lit_up_shot.jpg'), desc: 'Six wheels, scaled down from the Mars rover design, built from off-the-shelf parts.' },
    koch: { name: 'Koch v1.1', type: 'Robot arm', code: 'RA', level: 'Beginner', score: 91, cost: '€673', parts: 16, by: 'jess-moss', image: gh('jess-moss/koch-v1-1/1a553e1fa7d5404b51bbd83b99b0f7eba54888e0/pictures/Follower_And_Leader_Arm.jpg'), desc: 'A leader and follower pair with Dynamixel servos, made for LeRobot.' },
    aloha: { name: 'AlohaMini2', type: 'Home', code: 'HO', level: 'Advanced', score: 95, cost: '$1,000', parts: 40, by: 'liyiteng', image: gh('liyiteng/AlohaMini/17c6a98d79881a45ab869c1f392ed89c0723a298/AlohaMini1/docs/media/alohamini_git.png'), desc: 'A dual-arm mobile robot with a motorized vertical lift.' },
    korio: { name: 'Koriobots', type: 'Other', code: 'OT', level: 'Intermediate', score: 98, cost: '$972', parts: 30, by: 'madelinegannon', image: gh('madelinegannon/koriobots/3cb1d7ebbd38546eddf231056d3d88b01f0b1c3b/assets/hardware/koriobots_cable_drum.jpg'), desc: 'Cable-driven robots that move objects through the air, for art installations.' },
    pingti: { name: 'PingTi Arm', type: 'Robot arm', code: 'RA', level: 'Intermediate', score: 89, cost: '€218', parts: 12, by: 'nomorewzx', image: gh('nomorewzx/PingTi-Arm/9108729b79bc3509642386bb42948859ef4cbaf5/media/pingti_arm_demo.jpg'), desc: 'A human-arm-scale arm based on the SO-100, with a 600 mm reach.' }
  };
  const types = [
    { name: 'Robot arms', code: 'RA', count: 80, q: 'Robot arm', image: R.koch.image },
    { name: 'Wheeled', code: 'WH', count: 93, q: 'Wheeled', image: gh('LevinTamir/MARPY/79edbec15a9e35e40845a0a2c5e67aeef37e966d/docs/images/final_assembly1.jpeg') },
    { name: 'Quadrupeds', code: 'QD', count: 58, q: 'Quadruped', image: gh('runeharlyk/SpotMicroESP32-Leika/2b594d602ba17f9540042dee8cd755adad615dc7/images/leika.jpg') },
    { name: 'Drones', code: 'DR', count: 51, q: 'Drone', image: gh('Degas01/bio-inspired_ornithopter/5452951ff4bbd21ee3a1bd2b492d35c89593168d/robin_source/docs/figures/IMG_6206.jpg') },
    { name: 'Humanoids', code: 'HU', count: 39, q: 'Humanoid', image: gh('Roboparty/roboto_origin/c71fd9287d28104dca111d7c25b908fa3f45f8e4/assets/1280X1280.JPEG') },
    { name: 'Self-driving 1:10', code: 'SD', count: 20, q: 'Self-driving', image: gh('Jayden-boop/WRO-2025/5f06ce544e3f53c2732a72621d463a6b3f765d2d/v-photos/Car_Front.jpg') },
    { name: 'Home robots', code: 'HO', count: 19, q: 'Home', image: R.aloha.image },
    { name: 'Other robots', code: 'OT', count: 115, q: 'Other', image: R.korio.image }
  ];
  const trending = [
    { name: 'OOMWOO', kind: 'Robot', desc: 'An open-source home robot vacuum that maps rooms with a lidar.', image: gh('makerspet/oomwoo/5f03656993a2e775e1f1e848ed0d3d9f167d747d/assets/vacuum_model_top.webp') },
    { name: 'Ultralytics YOLO', kind: 'Software', desc: 'Computer vision models and a Python package for detection.' },
    { name: 'Tiny Engineer', kind: 'Robot', desc: 'A small desktop robot that moves and changes its face.', image: gh('jamro/tiny-engineer/8821a07969788f52c232cab2c377d797524d4334/docs/tiny-engineer-preview.jpg') },
    { name: 'whisper.cpp', kind: 'Software', desc: "A C/C++ port of OpenAI's Whisper speech recognition model." },
    { name: 'Roboto Origin', kind: 'Robot', desc: 'A fully open-source DIY humanoid robot.', image: types[4].image }
  ];
  const newest = [
    { name: 'EWU ASME SDC 2026 Robot', kind: 'Robot', desc: 'A remotely controlled garbage truck robot.', image: gh('SethHibpshman/EWU-ASME-SDC-2026-Robot/c2f365e5287dec020661b41383e6e58cc9e1643d/assets/fig06-chassis-final-gallery.png') },
    { name: 'Being-H0.5', kind: 'AI model', desc: 'A vision-language-action base model for robots.' },
    { name: 'OnesArm', kind: 'Robot', desc: 'A modular serial robotic arm built from interchangeable parts.', image: gh('Robusr/OnesArm/f5d0613ae5b104bb1e21175de79a9b4dab99eeff/media/photos/project/onesarm_prototype.jpg') },
    { name: 'DECO', kind: 'AI model', desc: 'A compact diffusion policy for bimanual dexterous tasks.' },
    { name: 'Delta Robot ACT vs Diffusion Policy', kind: 'Robot', desc: 'A 3-DOF delta robot with an electromagnet gripper.', image: gh('KirkEHaskell/delta-robot-act-vs-diffusion/ec847269bff4cdf62ca8d01d63e4f9b5460741b3/media/diffusion_best_n100_s50k_2x.gif') }
  ];
  const collections = [
    { name: 'Ready to build', count: 21 }, { name: 'Beginner', count: 31 }, { name: 'Under €200', count: 31 },
    { name: '3D printable', count: 322 }, { name: 'Has a 3D model', count: 59 }, { name: 'Commercial use allowed', count: 355 },
    { name: 'Works with AI', count: 77 }, { name: 'Guide in English', count: 392 }, { name: 'Guides in Chinese', count: 68 }, { name: 'Guides in Japanese', count: 17 }
  ];
  const so101 = {
    ...R.so101,
    longDesc: 'A low-cost 3D-printed robot arm built as a leader and follower pair, for teleoperation and for teaching tasks by demonstration with LeRobot.',
    repo: 'github.com/TheRobotStudio/SO-ARM100', repoUrl: 'https://github.com/TheRobotStudio/SO-ARM100',
    commit: '5f6d2b8', commitFull: '5f6d2b876a53a4872e405b991dd925556c9e38a4',
    tags: ['Robot arm', 'Works with AI', 'LeRobot', '3D model (URDF)', '3D printable'],
    costFull: '€226.30',
    specs: [
      { k: 'Estimated cost', v: '€226.30', num: true }, { k: 'Level', v: 'Beginner' }, { k: 'Parts', v: '8', num: true },
      { k: 'Tools', v: '3D printer' }, { k: 'Hardware license', v: 'Apache-2.0' }, { k: 'Software license', v: 'Apache-2.0' }, { k: 'Commercial use', v: 'Allowed' }
    ],
    bom: [
      { part: 'STS3215 servo 7.4 V, 1/345 gear (C001)', qty: 7, unit: 12.2, shop: 'Alibaba' },
      { part: 'STS3215 servo 7.4 V, 1/191 gear (C044)', qty: 2, unit: 12.2, shop: 'Alibaba' },
      { part: 'STS3215 servo 7.4 V, 1/147 gear (C046)', qty: 3, unit: 12.2, shop: 'Alibaba' },
      { part: 'Motor control board', qty: 2, unit: 11.4, shop: 'Amazon' },
      { part: 'USB-C cable, 2 pcs', qty: 1, unit: 7, shop: 'Amazon' },
      { part: 'Power supply', qty: 2, unit: 15.7, shop: 'Amazon' },
      { part: 'Table clamp, 4 pcs', qty: 1, unit: 9.7, shop: 'Amazon' },
      { part: 'Screwdriver set', qty: 1, unit: 9, shop: 'Amazon' }
    ],
    criteria: [
      { name: '3D and CAD files', got: 20, max: 20, detail: '104 printable parts, 36 CAD source files' },
      { name: 'Parts list', got: 20, max: 20, detail: '8 lines, each with a quantity, a price and a shop link' },
      { name: 'Robot description', got: 15, max: 15, detail: 'A URDF with all its mesh files' },
      { name: 'Documentation', got: 15, max: 15, detail: 'A 12,508-character README with 17 pictures and 6 build steps' },
      { name: 'Software', got: 13, max: 15, detail: 'Code linked in another repository, not checked by Robotheca' },
      { name: 'Licenses', got: 10, max: 10, detail: 'Apache-2.0 for the hardware and the software' },
      { name: 'Simulation', got: 5, max: 5, detail: 'One MuJoCo, Gazebo, Webots or Isaac simulation file' }
    ],
    guide: [
      { title: 'Get the parts for both arms', src: 'README.md' },
      { title: 'Print the parts', src: 'README.md' },
      { title: 'Install LeRobot', src: 'huggingface.co' },
      { title: 'Set the motor IDs and baud rates', src: 'huggingface.co' },
      { title: 'Assemble the arms joint by joint', src: 'huggingface.co' },
      { title: 'Calibrate the leader and follower arms', src: 'huggingface.co' }
    ],
    files: [
      { name: 'Robot description (URDF)', path: 'Simulation/SO101/so101_new_calib.urdf' },
      { name: '3D printable parts', path: 'STL/SO101' },
      { name: 'CAD files', path: 'STEP/SO101' },
      { name: 'Print settings', path: '3DPRINT.md' },
      { name: 'Simulation files', path: 'Simulation/SO101' },
      { name: 'robot.yaml', path: 'Robotheca metadata' }
    ],
    community: ['Issues on GitHub', 'Pull requests on GitHub', 'Are you the creator? Manage this robot', 'Report this robot'],
    software: [{ name: 'LeRobot', kind: 'Software' }, { name: 'SmolVLA', kind: 'AI model' }]
  };
  so101.bom.forEach(b => { b.unitLabel = '€' + b.unit.toFixed(2); b.sub = '€' + (b.unit * b.qty).toFixed(2); });
  return {
    stats: { robots: 475, software: 808, ai: 79, ready: 21 },
    robots: R, ready: [R.so101, R.lekiwi, R.sesame, R.jpl], more: [R.koch, R.aloha, R.korio, R.pingti],
    types, trending, newest, collections, so101
  };
})();
