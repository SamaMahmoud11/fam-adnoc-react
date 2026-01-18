export const seedAssets = [

  { id:"CP-101", name:"Centrifugal Pump CP-101", desc:"High-pressure water circulation pump for cooling system",

    l1:"Machinery", l2:"Pumps & Compressors", l3:"Centrifugal Pumps", confidence:95, cost:45000 },

  { id:"HX-202", name:"Heat Exchanger HX-202", desc:"Shell and tube heat exchanger for process cooling",

    l1:"Machinery", l2:"Heat Transfer Equipment", l3:"Shell & Tube Exchangers", confidence:88, cost:78000 },

  { id:"V-303", name:"Pressure Vessel V-303", desc:"Vertical storage tank for liquid processing",

    l1:"Equipment", l2:"Pressure Vessels", l3:"Storage Tanks", confidence:62, cost:125000 },

  { id:"CV-404", name:"Control Valve CV-404", desc:"Automated flow control valve with pneumatic actuator",

    l1:"Instrumentation", l2:"Control Valves", l3:"Pneumatic Valves", confidence:71, cost:15000 },

  { id:"M-505", name:"Electric Motor M-505", desc:"Three-phase induction motor 100HP for pump drive",

    l1:"Electrical", l2:"Motors", l3:"Induction Motors", confidence:92, cost:32000 },

  { id:"FS-606", name:"Filtration System FS-606", desc:"Multi-stage particle filtration unit for water treatment",

    l1:"Machinery", l2:"Filtration Equipment", l3:"Particle Filters", confidence:58, cost:67000 },

  { id:"AC-707", name:"Air Compressor AC-707", desc:"Rotary screw air compressor for pneumatic systems",

    l1:"Machinery", l2:"Pumps & Compressors", l3:"Air Compressors", confidence:85, cost:54000 },

  { id:"TS-808", name:"Temperature Sensor TS-808", desc:"Industrial temperature sensor for process monitoring",

    l1:"Instrumentation", l2:"Sensors", l3:"Temperature Sensors", confidence:83, cost:2500 },

  { id:"MT-909", name:"Mixing Tank MT-909", desc:"Stainless steel mixing tank for chemical blending",

    l1:"Equipment", l2:"Process Equipment", l3:"Mixing Tanks", confidence:66, cost:89000 },

  { id:"SRV-1010", name:"Safety Relief Valve SRV-1010", desc:"Pressure relief valve for safety compliance",

    l1:"Instrumentation", l2:"Valves", l3:"Safety Valves", confidence:79, cost:8500 },

];

export function makePendingAsset(i){

  const suffix = 1100 + i;

  const options = [

    { id:`HP-${suffix}`, name:`Hydraulic Pump HP-${suffix}`, desc:"Variable displacement hydraulic pump for press system", cost:38000 },

    { id:`CB-${suffix}`, name:`Conveyor Belt CB-${suffix}`, desc:"Heavy-duty rubber conveyor belt for material handling", cost:22000 },

    { id:`CT-${suffix}`, name:`Cooling Tower CT-${suffix}`, desc:"Cross-flow cooling tower for HVAC system", cost:145000 },

    { id:`FM-${suffix}`, name:`Flow Meter FM-${suffix}`, desc:"Electromagnetic flow meter with digital display", cost:5500 },

    { id:`SG-${suffix}`, name:`Steam Generator SG-${suffix}`, desc:"High-efficiency industrial steam generator", cost:185000 },

    { id:`PG-${suffix}`, name:`Pressure Gauge PG-${suffix}`, desc:"Digital pressure gauge with alarm output", cost:1200 },

    { id:`GB-${suffix}`, name:`Gearbox GB-${suffix}`, desc:"Helical gear reducer for speed reduction", cost:18500 },

  ];

  const pick = options[i % options.length];

  return {

    id: pick.id, name: pick.name, desc: pick.desc,

    l1:"Pending", l2:"Pending", l3:"Pending",

    confidence: null, cost: pick.cost, pending:true

  };

}

export function badgeFor(asset){

  if (asset.pending || asset.confidence === null) return { cls:"pending", text:"Pending" };

  const c = asset.confidence;

  if (c >= 80) return { cls:"high", text:`High - ${c}%` };

  if (c >= 60) return { cls:"med", text:`Medium - ${c}%` };

  return { cls:"low", text:`Low - ${c}%` };

}

export function bucket(asset){

  if (asset.pending || asset.confidence === null) return "pending";

  if (asset.confidence >= 80) return "high";

  if (asset.confidence >= 60) return "medium";

  return "low"; 

}
 