const deviceDiagnostics = {
  generalQuestions: [
    {
      id: 'call_functionality',
      title: 'Cellular Connectivity',
      description: 'Are you able to make and receive calls properly?',
      options: [
        { id: 'yes', label: 'Yes', value: true },
        { id: 'no', label: 'No', value: false }
      ]
    },
    {
      id: 'touch_screen',
      title: 'Touch Response',
      description: 'Is your device\'s touch screen working perfectly across all areas?',
      options: [
        { id: 'yes', label: 'Yes', value: true },
        { id: 'no', label: 'No', value: false }
      ]
    },
    {
      id: 'original_screen',
      title: 'Screen Originality',
      description: 'Has the screen ever been replaced at a local (non-authorized) shop?',
      options: [
        { id: 'yes', label: 'Original/Auth-Replaced', value: true },
        { id: 'no', label: 'Changed at Local Shop', value: false }
      ]
    },
    {
      id: 'warranty',
      title: 'Manufacturer Warranty',
      description: 'Is your device still under the official brand warranty?',
      options: [
        { id: 'yes', label: 'Yes', value: true },
        { id: 'no', label: 'No', value: false }
      ]
    },
    {
      id: 'gst_bill',
      title: 'Valid GST Bill',
      description: 'Do you have the original GST bill with a matching IMEI?',
      options: [
        { id: 'yes', label: 'Yes', value: true },
        { id: 'no', label: 'No', value: false }
      ]
    }
  ],

  defectsSelection: {
    title: 'Physical Damage',
    description: 'Select any visible defects on the screen or body',
    options: [
      { id: 'screen_broken', label: 'Screen Cracked / Scratched', value: false, images: require('../assets/defects/screenscrach.webp') },
      { id: 'screen_deadspot', label: 'Dead Spots / Lines / Faded', value: false, images: require('../assets/defects/deadspot.webp') },
      { id: 'body_scratch', label: 'Body Scratches / Dents', value: false, images: require('../assets/defects/dentondevice.webp') },
      { id: 'panel_missing', label: 'Broken / Missing Panels', value: false, images: require('../assets/defects/devicepannel.webp') }
    ]
  },

  screenPhysicalCondition: {
    title: 'Screen Condition',
    subtitle: 'Physical State',
    description: 'Provide more details about the physical damage to your screen',
    condition: (selections) => selections.screen_broken === true,
    options: [
      { id: 'screen_cracked', label: 'Glass is Cracked', value: false, images: require('../assets/defects/screencrack.webp') },
      { id: 'screen_chipped', label: 'Chipped at Corners', value: false, images: require('../assets/defects/crackoutside.webp') },
      { id: 'screen_scratches_many', label: 'Heavy Scratches (>2)', value: false, images: require('../assets/defects/screenscrach.webp') },
      { id: 'screen_scratches_few', label: 'Minor Scratches (1-2)', value: false, images: require('../assets/defects/12scrachesonscreen.webp') }
    ]
  },

  screenDefectsDetails: {
    title: 'Display Quality',
    description: 'Identify any internal display issues like spots or lines',
    condition: (selections) => selections.screen_deadspot === true,
    sections: [
      {
        id: 'dead_pixels',
        title: 'Dead Pixels & Spots',
        description: 'Check for black dots or bright spots',
        options: [
          { id: 'dead_pixels_heavy', label: 'Heavy Spots', value: false, images: require('../assets/defects/largespots.webp') },
          { id: 'dead_pixels_many', label: '3+ Minor Spots', value: false, images: require('../assets/defects/3minorspot.webp') },
          { id: 'dead_pixels_few', label: '1-2 Minor Spots', value: false, images: require('../assets/defects/1minorspot.webp') },
          { id: 'dead_pixels_none', label: 'Perfectly Clear', value: false, images: require('../assets/defects/nominorspot.webp') }
        ]
      },
      {
        id: 'visible_lines',
        title: 'Visible Lines',
        description: 'Check for vertical/horizontal lines',
        options: [
          { id: 'visible_lines_yes', label: 'Lines Visible', value: false, images: require('../assets/defects/visiblelines.webp') },
          { id: 'visible_lines_edges', label: 'Edges Faded', value: false, images: require('../assets/defects/faded.webp') },
          { id: 'visible_lines_none', label: 'No Lines', value: false, images: require('../assets/defects/goodscreen.webp') }
        ]
      },
      {
        id: 'discoloration',
        title: 'Discoloration',
        description: 'Check for yellowing or tint issues',
        options: [
          { id: 'discoloration_major', label: 'Major Shadow', value: false, images: require('../assets/defects/majordiscolor.webp') },
          { id: 'discoloration_minor', label: 'Minor Tint', value: false, images: require('../assets/defects/minordiscolor.webp') },
          { id: 'discoloration_none', label: 'Perfect Colors', value: false, images: require('../assets/defects/goodscreen.webp') }
        ]
      }
    ]
  },

  bodyDefectsScratches: {
    title: 'Body Condition',
    description: 'Detail the extent of body damage',
    condition: (selections) => selections.body_scratch === true,
    sections: [
      {
        id: 'body_scratches',
        title: 'Device Frame Scratches',
        description: 'Scratches on the side or back',
        options: [
          { id: 'body_scratches_many', label: 'Heavy Scratches', value: false, images: require('../assets/defects/2scraches.webp') },
          { id: 'body_scratches_few', label: 'Minor Scratches', value: false, images: require('../assets/defects/12scrachesonscreen.webp') },
          { id: 'body_scratches_none', label: 'No Scratches', value: false, images: require('../assets/defects/noscrach.webp') }
        ]
      },
      {
        id: 'body_dents',
        title: 'Dents & Bends',
        description: 'Impact damage on the frame',
        options: [
          { id: 'body_dents_many', label: 'Major Dents', value: false, images: require('../assets/defects/bent.webp') },
          { id: 'body_dents_few', label: 'Small Dents', value: false, images: require('../assets/defects/2dents.webp') },
          { id: 'body_dents_none', label: 'No Dents', value: false, images: require('../assets/defects/notbent.webp') }
        ]
      }
    ]
  },

  bodyDefectsPanels: {
    title: 'Panel & Structure',
    description: 'Check for physical integrity issues',
    condition: (selections) => selections.panel_missing === true,
    sections: [
      {
        id: 'panel_condition',
        title: 'Back/Side Panel',
        description: 'Condition of the outer shell',
        options: [
          { id: 'panel_cracked', label: 'Cracked / Broken', value: false, images: require('../assets/defects/cracedside.webp') },
          { id: 'panel_good', label: 'Perfectly Intact', value: false, images: require('../assets/defects/devicepannel.webp') }
        ]
      },
      {
        id: 'device_bent',
        title: 'Structural Bent',
        description: 'Is the phone frame curved or bent?',
        options: [
          { id: 'device_bent_yes', label: 'Device is Bent', value: false, images: require('../assets/defects/devicepannel.webp') },
          { id: 'screen_loose', label: 'Loose Screen/Gap', value: false, images: require('../assets/defects/loosescreen.webp') },
          { id: 'device_straight', label: 'Perfectly Straight', value: false, images: require('../assets/defects/notbent.webp') }
        ]
      }
    ]
  },

  functionalProblems: {
    title: 'Functionality Check',
    description: 'Select any hardware components that are NOT working',
    options: [
      { id: 'front_camera', label: 'Front Camera', value: false, images: require('../assets/defects/frontcamera.webp') },
      { id: 'back_camera', label: 'Back Camera', value: false, images: require('../assets/defects/backcamera.webp') },
      { id: 'volume_button', label: 'Volume Buttons', value: false, images: require('../assets/defects/volumebutton.webp') },
      { id: 'touch', label: 'Fingerprint / ID', value: false, images: require('../assets/defects/fingerprint.webp') },
      { id: 'wifi', label: 'WiFi Connectivity', value: false, images: require('../assets/defects/wifi.webp') },
      { id: 'speaker', label: 'Loudspeaker', value: false, images: require('../assets/defects/speaker.webp') },
      { id: 'silent_button', label: 'Mute/Silent Switch', value: false, images: require('../assets/defects/silentbutton.webp') },
      { id: 'face_sensor', label: 'Face ID Sensor', value: false, images: require('../assets/defects/facesensor.webp') },
      { id: 'power_button', label: 'Power Button', value: false, images: require('../assets/defects/powerbutton.webp') },
      { id: 'charging_port', label: 'Charging Port', value: false, images: require('../assets/defects/chargingport.webp') },
      { id: 'audio_receiver', label: 'Earpiece Speaker', value: false, images: require('../assets/defects/audioreceiver.webp') },
      { id: 'camera_glass', label: 'Camera Lens Glass', value: false, images: require('../assets/defects/cameraglass.webp') },
      { id: 'microphone', label: 'Microphone', value: false, images: require('../assets/defects/mic.webp') },
      { id: 'bluetooth', label: 'Bluetooth', value: false, images: require('../assets/defects/bluetooth.webp') },
      { id: 'vibrator', label: 'Vibration Motor', value: false, images: require('../assets/defects/vibrartor.webp') },
      { id: 'proximity', label: 'Proximity Sensor', value: false, images: require('../assets/defects/proximity.webp') },
      { id: 'battery_service', label: 'Battery Service', value: false, images: require('../assets/defects/battery.webp') },
      { id: 'battery_health_80_85', label: 'Health: 80-85%', value: false, images: require('../assets/defects/batteryhealth.webp') },
      { id: 'battery_health_85_90', label: 'Health: 85-90%', value: false, images: require('../assets/defects/batteryhealth.webp') },
      { id: 'battery_health_90_95', label: 'Health: 90-95%', value: false, images: require('../assets/defects/batteryhealth.webp') },
      { id: 'battery_health_95_100', label: 'Health: 95-100%', value: false, images: require('../assets/defects/batteryhealth.webp') }
    ]
  },

  warrantyAndBill: {
    title: 'Device Age',
    description: 'Select the approximate age of your mobile phone',
    options: [
      { id: 'below_3_months', label: 'New (< 3 months)', value: false },
      { id: 'three_months_6_months', label: '3 - 6 months', value: false },
      { id: 'six_months_11_months', label: '6 - 11 months', value: false },
      { id: 'above_11_months', label: 'Old (> 11 months)', value: false }
    ]
  },

  accessories: {
    title: 'Original Accessories',
    description: 'Select available original accessories to increase value',
    options: [
      { id: 'original_box', label: 'Original Box', value: false, images: require('../assets/defects/originalbox.webp') },
      { id: 'original_charger', label: 'Original Charger', value: false, images: require('../assets/defects/batteryhealth.webp') }
    ]
  }
};


// Helper function to get user-friendly defect descriptions
export const getDefectDescription = (defectId, isBonus = false) => {
    const defectMap = {
        // Screen Issues
        'screen_broken': 'Screen broken or scratched',
        'screen_cracked': 'Screen cracked or glass broken',
        'screen_chipped': 'Screen chipped outside display area',
        'screen_scratches_many': 'More than 2 scratches on screen',
        'screen_scratches_few': '1-2 scratches on screen',
        'screen_deadspot': 'Dead spots or visible lines on screen',
        'dead_pixels_heavy': 'Large visible spots on screen',
        'dead_pixels_many': '3 or more minor spots on screen',
        'dead_pixels_few': '1-2 minor spots on screen',
        'dead_pixels_none': 'No spots on screen',
        'visible_lines_yes': 'Visible lines on display',
        'visible_lines_edges': 'Display faded along edges',
        'visible_lines_none': 'No lines on display',
        'discoloration_major': 'Major discoloration on screen',
        'discoloration_minor': 'Minor discoloration on screen',
        'discoloration_none': 'No discoloration on screen',
        
        // Body Issues
        'body_scratch': 'Scratches or dents on device body',
        'body_scratches_many': 'More than 2 scratches on body',
        'body_scratches_few': '1-2 scratches on body',
        'body_scratches_none': 'No scratches on body',
        'body_dents_many': 'Major dents or more than 2',
        'body_dents_few': '1-2 minor dents',
        'body_dents_none': 'No dents on body',
        'panel_missing': 'Device panel missing or broken',
        'panel_cracked': 'Cracked or broken side/back panel',
        'panel_good': 'No defects on side or back panel',
        'device_bent_yes': 'Bent or curved panel',
        'screen_loose': 'Loose screen with gap',
        'device_straight': 'Device not bent',
        
        // Functional Issues
        'front_camera': 'Front camera not working',
        'back_camera': 'Back camera not working',
        'volume_button': 'Volume button not working',
        'touch': 'Fingerprint sensor not working',
        'wifi': 'WiFi not working',
        'speaker': 'Speaker faulty',
        'silent_button': 'Silent button not working',
        'face_sensor': 'Face sensor not working',
        'power_button': 'Power button not working',
        'charging_port': 'Charging port not working',
        'audio_receiver': 'Audio receiver not working',
        'camera_glass': 'Camera glass broken',
        'microphone': 'Microphone not working',
        'bluetooth': 'Bluetooth not working',
        'vibrator': 'Vibrator not working',
        'proximity': 'Proximity sensor not working',
        'battery_service': 'Battery health below 80%',
        'battery_health_80_85': 'Battery health reduced to 80-85%',
        'battery_health_85_90': 'Battery health reduced to 85-90%',
        'battery_health_90_95': 'Battery health reduced to 90-95%',
        'battery_health_95_100': 'Battery health reduced to 95-100%',
        
        // General Issues
        'call_functionality': 'Call functionality not working',
        'touch_screen': 'Touch screen not working',
        'original_screen': 'Non-original screen',
        'warranty': isBonus ? 'Under manufacturer warranty' : 'No warranty',
        'gst_bill': isBonus ? 'GST bill with IMEI available' : 'No GST bill',
        
        // Accessories
        'original_box': 'Original box with IMEI',
        'original_charger': 'Original charger included',
        

        
        // Laptop-specific defects
        'Screen Cracked': 'Screen cracked or broken',
        'Screen Scratched': 'Screen scratched',
        'Dead Pixels': 'Dead pixels on screen',
        'Display Flickering': 'Screen flickering',
        'Display Discoloration': 'Screen color issues',
        'Touch Screen Not Working': 'Touch screen not responding',
        'Display Lines': 'Visible lines on screen',
        'Display Spots': 'Visible spots on screen',
        'Battery Not Charging': 'Battery not charging',
        'Battery Draining Fast': 'Battery draining quickly',
        'Power Button Not Working': 'Power button not working',
        'Charging Port Damaged': 'Charging port damaged',
        'Battery Swollen': 'Battery swollen',
        'Battery Health Poor': 'Battery health below 80%',
        'Keyboard Not Working': 'Keyboard not working',
        'Touchpad Not Working': 'Touchpad not working',
        'Keyboard Keys Missing': 'Missing keyboard keys',
        'Touchpad Scratched': 'Touchpad scratched',
        'Keyboard Keys Sticky': 'Sticky keyboard keys',
        'RAM Not Working': 'RAM not working',
        'Hard Drive Failing': 'Hard drive failing',
        'SSD Not Working': 'SSD not working',
        'Motherboard Issues': 'Motherboard problems',
        'CPU Overheating': 'CPU overheating',
        'Fan Not Working': 'Fan not working',
        'Fan Noisy': 'Fan making noise',
        'WiFi Not Working': 'WiFi not working',
        'Bluetooth Not Working': 'Bluetooth not working',
        'USB Ports Not Working': 'USB ports not working',
        'Ethernet Not Working': 'Ethernet not working',
        'Network Card Issues': 'Network card problems',
        'Hinge Broken': 'Laptop hinge broken',
        'Case Damaged': 'Laptop case damaged',
        'Screen Hinge Loose': 'Screen hinge loose',
        'Body Scratched': 'Laptop body scratched',
        'Body Dented': 'Laptop body dented',
        'Panel Missing': 'Laptop panel missing',
        'Screen Loose': 'Screen loose from body',
        'Operating System Issues': 'OS problems',
        'Software Not Working': 'Software not working',
        'Driver Issues': 'Driver problems',
        'Boot Issues': 'Computer not starting',
        'Speaker Not Working': 'Speaker not working',
        'Microphone Not Working': 'Microphone not working',
        'Webcam Not Working': 'Webcam not working',
        'CD Drive Not Working': 'CD drive not working',
        'Audio Jack Not Working': 'Audio jack not working'
    };
    
    return defectMap[defectId] || defectId;
};

export default deviceDiagnostics;