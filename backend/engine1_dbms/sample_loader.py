"""
Engine 1 (DBMS): Sample patent data provider.
Populates the database with 15 curated, technically realistic patent documents.
"""

from typing import List
from backend.shared.models import PatentRecord
from backend.engine1_dbms.repository import PatentRepository

SAMPLE_PATENTS_DATA = [
    {
        "patent_id": "PAT001",
        "title": "Solid-state lithium-ion battery with silicon-graphite composite anode",
        "abstract": "A high energy density solid-state lithium battery comprising a sulfide-based solid electrolyte and a nanostructured silicon-graphite composite anode.",
        "description": "The present invention relates to electrochemical energy storage systems. Specifically, it provides an all-solid-state secondary battery with enhanced cyclic stability under high C-rates and elevated thermal thresholds.",
        "applicant": "Acrovolt Energy Inc.",
        "inventors": ["Elena Rostova", "David K. Chen"],
        "publication_date": "2023-04-12",
        "source_url": "https://patents.example.org/PAT001"
    },
    {
        "patent_id": "PAT002",
        "title": "Bifacial photovoltaic solar cell with passivated emitter rear contact",
        "abstract": "A bifacial silicon solar cell structure having an ultra-thin aluminum oxide passivation layer and textured front-side anti-reflective coating for enhanced photon absorption.",
        "description": "Disclosed herein are photovoltaic devices capable of generating electrical energy from both incident front light and albedo reflected light from the rear ground surface with conversion efficiency exceeding 24.5%.",
        "applicant": "Helios Solar Tech",
        "inventors": ["Amara Okafor", "Lucas Becker"],
        "publication_date": "2022-09-18",
        "source_url": "https://patents.example.org/PAT002"
    },
    {
        "patent_id": "PAT003",
        "title": "Deep neural network accelerator architecture with low-power systolic array",
        "abstract": "A hardware accelerator architecture optimized for convolutional and transformer tensor operations utilizing a sparse matrix systolic array and zero-skipping logic.",
        "description": "An integrated circuit hardware accelerator designed to perform low-precision 8-bit integer matrix multiplications with dynamic power-gating for edge AI processing and natural language inference workloads.",
        "applicant": "Synthetix Silicon Corp.",
        "inventors": ["Kavita Nair", "Marcus Vance"],
        "publication_date": "2023-11-05",
        "source_url": "https://patents.example.org/PAT003"
    },
    {
        "patent_id": "PAT004",
        "title": "Continuous glucose monitoring wearable sensor with micro-needle array",
        "abstract": "A minimally invasive wearable biosensor comprising an array of biocompatible micro-needles coated with glucose oxidase enzyme for interstitial fluid monitoring.",
        "description": "The invention describes an epidermal biosensor patch configured to communicate wirelessly via Bluetooth Low Energy with a smartphone monitoring application, featuring automatic calibration and 14-day wear life.",
        "applicant": "BioSense Devices LLC",
        "inventors": ["Rachel Green", "Taro Tanaka"],
        "publication_date": "2021-06-30",
        "source_url": "https://patents.example.org/PAT004"
    },
    {
        "patent_id": "PAT005",
        "title": "Quantum dot light emitting diode with inorganic charge transport layer",
        "abstract": "An electroluminescent device comprising a colloidal quantum dot emissive layer disposed between an inorganic metal-oxide electron transport layer and a polymer hole transport layer.",
        "description": "A display and lighting device exhibiting high color purity, narrow emission full-width at half-maximum, low turn-on voltage, and operational lifetime exceeding 10000 hours.",
        "applicant": "LuminoTech Displays",
        "inventors": ["Soren Lindqvist", "Mei Ling Zhao"],
        "publication_date": "2023-01-20",
        "source_url": "https://patents.example.org/PAT005"
    },
    {
        "patent_id": "PAT006",
        "title": "Autonomous vehicle lidar sensing system with adaptive point-cloud filtering",
        "abstract": "A solid-state lidar sensing apparatus for autonomous vehicles utilizing frequency-modulated continuous-wave FMCW laser emitters and real-time noise filtering.",
        "description": "The system processes 3D point cloud data streams in real time to classify obstacles and mitigate retro-reflector blooming in inclement weather conditions such as fog, heavy rain, and blowing snow.",
        "applicant": "VeloDrive Systems",
        "inventors": ["Christopher Miller", "Sunita Patel"],
        "publication_date": "2022-12-14",
        "source_url": "https://patents.example.org/PAT006"
    },
    {
        "patent_id": "PAT007",
        "title": "Distributed ledger protocol for secure peer-to-peer energy trading",
        "abstract": "A decentralized consensus protocol and cryptographic proof mechanism for automated microgrid settlement and renewable energy credit tracking.",
        "description": "Disclosed is an energy management architecture wherein residential solar producers trade surplus energy with local consumers using time-stamped zero-knowledge transactions on an immutable distributed ledger.",
        "applicant": "GridMesh Networks",
        "inventors": ["Daniel Weber", "Fatima Al-Mansoor"],
        "publication_date": "2023-03-22",
        "source_url": "https://patents.example.org/PAT007"
    },
    {
        "patent_id": "PAT008",
        "title": "High-efficiency cryogenic cooling system for superconducting magnetic coils",
        "abstract": "A closed-loop pulse tube cryocooler system maintaining temperatures below 4 Kelvin for magnetic resonance imaging and quantum computing coils.",
        "description": "A multi-stage cryostat with vibration-isolated thermal links and helium gas circulation providing continuous cooling for superconducting apparatus with low power consumption.",
        "applicant": "CryoCore Instruments",
        "inventors": ["Heinrich Bauer", "John O'Connor"],
        "publication_date": "2021-11-10",
        "source_url": "https://patents.example.org/PAT008"
    },
    {
        "patent_id": "PAT009",
        "title": "Microfluidic chip for automated nucleic acid extraction and detection",
        "abstract": "A lab-on-a-chip diagnostic platform integrating magnetic bead cell lysis, PCR amplification chambers, and fluorescent optical sensors.",
        "description": "The device provides point-of-care rapid molecular diagnosis of viral and bacterial pathogens within 30 minutes from unpurified clinical liquid samples.",
        "applicant": "NanoDiag Solutions",
        "inventors": ["Sophie Martin", "Kenji Takahashi"],
        "publication_date": "2023-07-08",
        "source_url": "https://patents.example.org/PAT009"
    },
    {
        "patent_id": "PAT010",
        "title": "Gallium nitride power semiconductor switch with low gate charge",
        "abstract": "A high-electron-mobility transistor HEMT based on gallium nitride GaN-on-silicon with an integrated gate protection diode and low on-resistance.",
        "description": "Disclosed is a wide bandgap power transistor capable of switching frequencies exceeding 1 MHz in power supply inverter circuits with minimal switching losses and superior thermal dissipation.",
        "applicant": "PowerSemi Labs",
        "inventors": ["Vikram Sethi", "Arthur Pendelton"],
        "publication_date": "2022-08-01",
        "source_url": "https://patents.example.org/PAT010"
    },
    {
        "patent_id": "PAT011",
        "title": "Hybrid wind turbine pitch control system using model predictive control",
        "abstract": "A pitch angle actuator control system for multi-megawatt offshore wind turbines that mitigates asymmetric aerodynamic loads under turbulent wind conditions.",
        "description": "The control system calculates optimal blade pitch angles using preview wind speed measurements from nacelle-mounted anemometers and lidar sensors to extend turbine fatigue life.",
        "applicant": "AeroGen Dynamics",
        "inventors": ["Lars Nielsen", "Chloe Dubois"],
        "publication_date": "2021-04-15",
        "source_url": "https://patents.example.org/PAT011"
    },
    {
        "patent_id": "PAT012",
        "title": "Optical coherence tomography imaging probe for cardiovascular diagnostics",
        "abstract": "A miniaturized rotational intravascular catheter equipped with a gradient-index lens and micromotor for high-resolution cross-sectional arterial scanning.",
        "description": "The intravascular imaging probe acquires optical backscattering profiles to detect coronary atherosclerotic plaque morphology, fibrous cap thickness, and stent apposition with micron-scale axial resolution.",
        "applicant": "VascularOptics Medical",
        "inventors": ["Hannah Schmidt", "Roberto Gomez"],
        "publication_date": "2023-10-02",
        "source_url": "https://patents.example.org/PAT012"
    },
    {
        "patent_id": "PAT013",
        "title": "Carbon capture and mineralization reactor utilizing alkaline industrial residues",
        "abstract": "An ex-situ carbonation reactor system that permanently sequesters carbon dioxide gas into stable calcium carbonate mineral aggregates using recycled slag.",
        "description": "The apparatus utilizes accelerated dissolution chemistry in a pressurized slurry bubble column to convert gaseous industrial flue gas emissions into construction-grade precipitated calcium carbonate.",
        "applicant": "TerraMineral Carbon",
        "inventors": ["Astrid Lindeman", "Devon Cole"],
        "publication_date": "2023-05-19",
        "source_url": "https://patents.example.org/PAT013"
    },
    {
        "patent_id": "PAT014",
        "title": "Graphene-enhanced polymer membrane for seawater desalination",
        "abstract": "A composite reverse osmosis filtration membrane incorporating single-layer nanoporous graphene sheets for ultra-high water flux and complete sodium chloride rejection.",
        "description": "The polyamide thin-film composite membrane exhibits biofouling resistance and chlorine tolerance, reducing specific energy consumption in reverse osmosis desalination plants by up to 25%.",
        "applicant": "AquaPure Nanotech",
        "inventors": ["Chen Wei", "Maria Santos"],
        "publication_date": "2022-11-28",
        "source_url": "https://patents.example.org/PAT014"
    },
    {
        "patent_id": "PAT015",
        "title": "Fault-tolerant quantum computing processor utilizing topological qubits",
        "abstract": "A quantum processing unit architecture employing Majorana zero-mode nanowires on a superconductor substrate to execute non-Abelian braiding operations.",
        "description": "Disclosed is a fault-tolerant scalable quantum computing device with hardware-level topological protection against local thermal and electromagnetic decoherence errors.",
        "applicant": "QuBit Dynamics",
        "inventors": ["Liam Thorne", "Siddharth Verma"],
        "publication_date": "2024-01-16",
        "source_url": "https://patents.example.org/PAT015"
    }
]


def load_initial_patents(repo: PatentRepository) -> int:
    """Inserts initial curated patents into the repository if database is empty."""
    existing_count = repo.count_patents()
    if existing_count > 0:
        return existing_count

    patents = [PatentRecord.from_dict(d) for d in SAMPLE_PATENTS_DATA]
    inserted = repo.insert_many_patents(patents)
    return inserted
