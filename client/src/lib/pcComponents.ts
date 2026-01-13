import { PCComponent } from "@shared/schema";

export const pcComponents: PCComponent[] = [
  // PROCESSADORES INTEL
  {
    id: "cpu-i3-12100f",
    type: "cpu",
    name: "Intel Core i3-12100F",
    brand: "Intel",
    price: 599,
    specs: { cores: 4, threads: 8, baseClock: "3.3GHz", boostClock: "4.3GHz", cache: "12MB" },
    platform: "intel",
    socket: "LGA1700",
    tdp: 58,
    stock: 5,
    active: true
  },
  {
    id: "cpu-i5-12400f",
    type: "cpu",
    name: "Intel Core i5-12400F",
    brand: "Intel",
    price: 899,
    specs: { cores: 6, threads: 12, baseClock: "2.5GHz", boostClock: "4.4GHz", cache: "18MB" },
    platform: "intel",
    socket: "LGA1700",
    tdp: 65,
    stock: 8,
    active: true
  },
  {
    id: "cpu-i5-13400f",
    type: "cpu",
    name: "Intel Core i5-13400F",
    brand: "Intel",
    price: 1199,
    specs: { cores: 10, threads: 16, baseClock: "2.5GHz", boostClock: "4.6GHz", cache: "20MB" },
    platform: "intel",
    socket: "LGA1700",
    tdp: 65,
    stock: 6,
    active: true
  },
  {
    id: "cpu-i7-13700f",
    type: "cpu",
    name: "Intel Core i7-13700F",
    brand: "Intel",
    price: 1999,
    specs: { cores: 16, threads: 24, baseClock: "2.1GHz", boostClock: "5.2GHz", cache: "30MB" },
    platform: "intel",
    socket: "LGA1700",
    tdp: 65,
    stock: 4,
    active: true
  },
  {
    id: "cpu-i9-13900f",
    type: "cpu",
    name: "Intel Core i9-13900F",
    brand: "Intel",
    price: 2899,
    specs: { cores: 24, threads: 32, baseClock: "2.0GHz", boostClock: "5.6GHz", cache: "36MB" },
    platform: "intel",
    socket: "LGA1700",
    tdp: 65,
    stock: 2,
    active: true
  },
  // NOVAS GERAÇÕES INTEL (EXEMPLOS REPRESENTATIVOS)
  {
    id: "cpu-i7-4770",
    type: "cpu",
    name: "Intel Core i7-4770 (4ª Geração)",
    brand: "Intel",
    price: 349,
    specs: { cores: 4, threads: 8, baseClock: "3.4GHz", socket: "LGA1150" },
    platform: "intel",
    socket: "LGA1150",
    tdp: 84,
    stock: 5,
    active: true
  },
  {
    id: "cpu-i7-7700",
    type: "cpu",
    name: "Intel Core i7-7700 (7ª Geração)",
    brand: "Intel",
    price: 499,
    specs: { cores: 4, threads: 8, baseClock: "3.6GHz", socket: "LGA1151" },
    platform: "intel",
    socket: "LGA1151",
    tdp: 65,
    stock: 4,
    active: true
  },
  {
    id: "cpu-i5-10400",
    type: "cpu",
    name: "Intel Core i5-10400 (10ª Geração)",
    brand: "Intel",
    price: 649,
    specs: { cores: 6, threads: 12, baseClock: "2.9GHz", socket: "LGA1200" },
    platform: "intel",
    socket: "LGA1200",
    tdp: 65,
    stock: 8,
    active: true
  },
  // INTEL GERAÇÕES 1, 2 E 3
  {
    id: "cpu-i7-920",
    type: "cpu",
    name: "Intel Core i7-920 (1ª Geração)",
    brand: "Intel",
    price: 149,
    specs: { cores: 4, threads: 8, baseClock: "2.66GHz" },
    platform: "intel",
    socket: "LGA1366",
    tdp: 130,
    stock: 3,
    active: true
  },
  {
    id: "cpu-i5-2500k",
    type: "cpu",
    name: "Intel Core i5-2500K (2ª Geração)",
    brand: "Intel",
    price: 199,
    specs: { cores: 4, threads: 4, baseClock: "3.3GHz" },
    platform: "intel",
    socket: "LGA1155",
    tdp: 95,
    stock: 6,
    active: true
  },
  {
    id: "cpu-i7-3770",
    type: "cpu",
    name: "Intel Core i7-3770 (3ª Geração)",
    brand: "Intel",
    price: 289,
    specs: { cores: 4, threads: 8, baseClock: "3.4GHz" },
    platform: "intel",
    socket: "LGA1155",
    tdp: 77,
    stock: 5,
    active: true
  },
  // LINHA RYZEN 1000, 2000, 3000 E APUS
  {
    id: "cpu-r5-1600",
    type: "cpu",
    name: "AMD Ryzen 5 1600",
    brand: "AMD",
    price: 349,
    specs: { cores: 6, threads: 12, baseClock: "3.2GHz" },
    platform: "amd",
    socket: "AM4",
    tdp: 65,
    stock: 8,
    active: true
  },
  {
    id: "cpu-r5-2600",
    type: "cpu",
    name: "AMD Ryzen 5 2600",
    brand: "AMD",
    price: 399,
    specs: { cores: 6, threads: 12, baseClock: "3.4GHz" },
    platform: "amd",
    socket: "AM4",
    tdp: 65,
    stock: 7,
    active: true
  },
  {
    id: "cpu-r5-3600",
    type: "cpu",
    name: "AMD Ryzen 5 3600",
    brand: "AMD",
    price: 549,
    specs: { cores: 6, threads: 12, baseClock: "3.6GHz" },
    platform: "amd",
    socket: "AM4",
    tdp: 65,
    stock: 10,
    active: true
  },
  {
    id: "cpu-r3-3200g",
    type: "cpu",
    name: "AMD Ryzen 3 3200G (APU)",
    brand: "AMD",
    price: 449,
    specs: { cores: 4, threads: 4, baseClock: "3.6GHz", graphics: "Vega 8" },
    platform: "amd",
    socket: "AM4",
    tdp: 65,
    stock: 12,
    active: true
  },
  {
    id: "cpu-r5-4600g",
    type: "cpu",
    name: "AMD Ryzen 5 4600G (APU)",
    brand: "AMD",
    price: 649,
    specs: { cores: 6, threads: 12, baseClock: "3.7GHz", graphics: "Vega 7" },
    platform: "amd",
    socket: "AM4",
    tdp: 65,
    stock: 9,
    active: true
  },
  {
    id: "cpu-r5-5600g",
    type: "cpu",
    name: "AMD Ryzen 5 5600G (APU)",
    brand: "AMD",
    price: 849,
    specs: { cores: 6, threads: 12, baseClock: "3.9GHz", graphics: "Vega 7" },
    platform: "amd",
    socket: "AM4",
    tdp: 65,
    stock: 15,
    active: true
  },
  // PROCESSADORES AMD (ANTIGOS E NOVOS)
  {
    id: "cpu-a10-5800k",
    type: "cpu",
    name: "AMD A10-5800K APU",
    brand: "AMD",
    price: 189,
    specs: { cores: 4, threads: 4, baseClock: "3.8GHz" },
    platform: "amd",
    socket: "FM2",
    tdp: 100,
    stock: 5,
    active: true
  },
  // ... (existing code remains but FM1 APU added)
  {
    id: "cpu-a8-3870k",
    type: "cpu",
    name: "AMD A8-3870K APU",
    brand: "AMD",
    price: 149,
    specs: { cores: 4, threads: 4, baseClock: "3.0GHz" },
    platform: "amd",
    socket: "FM1",
    tdp: 100,
    stock: 4,
    active: true
  },
  {
    id: "cpu-a10-7850k",
    type: "cpu",
    name: "AMD A10-7850K APU (FM2+)",
    brand: "AMD",
    price: 219,
    specs: { cores: 4, threads: 4, baseClock: "3.7GHz", graphics: "R7 Graphics" },
    platform: "amd",
    socket: "FM2",
    tdp: 95,
    stock: 6,
    active: true
  },
  {
    id: "cpu-fx-6300",
    type: "cpu",
    name: "AMD FX-6300",
    brand: "AMD",
    price: 249,
    specs: { cores: 6, threads: 6, baseClock: "3.5GHz" },
    platform: "amd",
    socket: "AM3+",
    tdp: 95,
    stock: 8,
    active: true
  },
  {
    id: "cpu-fx-8350",
    type: "cpu",
    name: "AMD FX-8350 Black Edition",
    brand: "AMD",
    price: 329,
    specs: { cores: 8, threads: 8, baseClock: "4.0GHz" },
    platform: "amd",
    socket: "AM3+",
    tdp: 125,
    stock: 4,
    active: true
  },
  // PROCESSADORES XEON
  {
    id: "cpu-xeon-e5-2670v2",
    type: "cpu",
    name: "Intel Xeon E5-2670 v2",
    brand: "Intel",
    price: 299,
    specs: { cores: 10, threads: 20, baseClock: "2.5GHz", boostClock: "3.3GHz", cache: "25MB", ecc: true },
    platform: "xeon",
    socket: "LGA2011",
    tdp: 115,
    stock: 15,
    active: true
  },
  {
    id: "cpu-xeon-e5-2680v3",
    type: "cpu",
    name: "Intel Xeon E5-2680 v3",
    brand: "Intel",
    price: 399,
    specs: { cores: 12, threads: 24, baseClock: "2.5GHz", boostClock: "3.3GHz", cache: "30MB", ecc: true },
    platform: "xeon",
    socket: "LGA2011-3",
    tdp: 120,
    stock: 10,
    active: true
  },
  {
    id: "cpu-xeon-e5-2696v4",
    type: "cpu",
    name: "Intel Xeon E5-2696 v4",
    brand: "Intel",
    price: 599,
    specs: { cores: 22, threads: 44, baseClock: "2.2GHz", boostClock: "3.6GHz", cache: "55MB", ecc: true },
    platform: "xeon",
    socket: "LGA2011-3",
    tdp: 150,
    stock: 6,
    active: true
  },
  // PLACAS-MÃE (COMPATIBILIDADE AMPLIADA)
  {
    id: "mb-h61m",
    type: "motherboard",
    name: "Placa-Mãe H61M LGA 1155 (2ª/3ª Ger)",
    brand: "Genérica",
    price: 299,
    specs: { slots: 2, memoryType: "DDR3" },
    platform: "intel",
    socket: "LGA1155",
    memoryType: "DDR3",
    formFactor: "Micro-ATX",
    stock: 8,
    active: true
  },
  {
    id: "mb-x58",
    type: "motherboard",
    name: "Placa-Mãe X58 LGA 1366 (1ª Ger)",
    brand: "Genérica",
    price: 389,
    specs: { slots: 3, memoryType: "DDR3" },
    platform: "intel",
    socket: "LGA1366",
    memoryType: "DDR3",
    formFactor: "ATX",
    stock: 4,
    active: true
  },
  {
    id: "mb-a55m",
    type: "motherboard",
    name: "Placa-Mãe A55M FM1",
    brand: "Genérica",
    price: 249,
    specs: { slots: 2, memoryType: "DDR3" },
    platform: "amd",
    socket: "FM1",
    memoryType: "DDR3",
    formFactor: "Micro-ATX",
    stock: 3,
    active: true
  },
  {
    id: "mb-h81m",
    type: "motherboard",
    name: "Placa-Mãe H81M LGA 1150",
    brand: "Genérica",
    price: 329,
    specs: { slots: 2, memoryType: "DDR3" },
    platform: "intel",
    socket: "LGA1150",
    memoryType: "DDR3",
    formFactor: "Micro-ATX",
    stock: 5,
    active: true
  },
  {
    id: "mb-h110m",
    type: "motherboard",
    name: "Placa-Mãe H110M LGA 1151",
    brand: "Genérica",
    price: 399,
    specs: { slots: 2, memoryType: "DDR4" },
    platform: "intel",
    socket: "LGA1151",
    memoryType: "DDR4",
    formFactor: "Micro-ATX",
    stock: 6,
    active: true
  },
  {
    id: "mb-a58m",
    type: "motherboard",
    name: "Placa-Mãe A58M FM2",
    brand: "Genérica",
    price: 289,
    specs: { slots: 2, memoryType: "DDR3" },
    platform: "amd",
    socket: "FM2",
    memoryType: "DDR3",
    formFactor: "Micro-ATX",
    stock: 4,
    active: true
  },
  {
    id: "mb-970a",
    type: "motherboard",
    name: "Placa-Mãe 970A AM3+",
    brand: "Genérica",
    price: 449,
    specs: { slots: 4, memoryType: "DDR3" },
    platform: "amd",
    socket: "AM3+",
    memoryType: "DDR3",
    formFactor: "ATX",
    stock: 3,
    active: true
  },
  {
    id: "mb-b660m-ds3h",
    type: "motherboard",
    name: "Gigabyte B660M DS3H DDR4",
    brand: "Gigabyte",
    price: 649,
    specs: { slots: 2, maxRam: "64GB", pcie: "PCIe 4.0", m2Slots: 1 },
    platform: "intel",
    socket: "LGA1700",
    chipset: "B660",
    memoryType: "DDR4",
    formFactor: "Micro-ATX",
    stock: 8,
    active: true
  },
  {
    id: "mb-b760m-aorus-elite",
    type: "motherboard",
    name: "Gigabyte B760M AORUS Elite AX",
    brand: "Gigabyte",
    price: 1099,
    specs: { slots: 4, maxRam: "128GB", pcie: "PCIe 5.0", m2Slots: 2, wifi: true },
    platform: "intel",
    socket: "LGA1700",
    chipset: "B760",
    memoryType: "DDR5",
    formFactor: "Micro-ATX",
    stock: 5,
    active: true
  },
  {
    id: "mb-z790-gaming-x",
    type: "motherboard",
    name: "Gigabyte Z790 Gaming X AX",
    brand: "Gigabyte",
    price: 1799,
    specs: { slots: 4, maxRam: "192GB", pcie: "PCIe 5.0", m2Slots: 4, wifi: true },
    platform: "intel",
    socket: "LGA1700",
    chipset: "Z790",
    memoryType: "DDR5",
    formFactor: "ATX",
    stock: 3,
    active: true
  },
  // PLACAS-MÃE AMD
  {
    id: "mb-b550m-ds3h",
    type: "motherboard",
    name: "Gigabyte B550M DS3H",
    brand: "Gigabyte",
    price: 549,
    specs: { slots: 2, maxRam: "64GB", pcie: "PCIe 4.0", m2Slots: 1 },
    platform: "amd",
    socket: "AM4",
    chipset: "B550",
    memoryType: "DDR4",
    formFactor: "Micro-ATX",
    stock: 10,
    active: true
  },
  {
    id: "mb-b550-aorus-elite",
    type: "motherboard",
    name: "Gigabyte B550 AORUS Elite V2",
    brand: "Gigabyte",
    price: 899,
    specs: { slots: 4, maxRam: "128GB", pcie: "PCIe 4.0", m2Slots: 2 },
    platform: "amd",
    socket: "AM4",
    chipset: "B550",
    memoryType: "DDR4",
    formFactor: "ATX",
    stock: 6,
    active: true
  },
  {
    id: "mb-b650-gaming-x",
    type: "motherboard",
    name: "Gigabyte B650 Gaming X AX",
    brand: "Gigabyte",
    price: 1299,
    specs: { slots: 4, maxRam: "128GB", pcie: "PCIe 5.0", m2Slots: 2, wifi: true },
    platform: "amd",
    socket: "AM5",
    chipset: "B650",
    memoryType: "DDR5",
    formFactor: "ATX",
    stock: 4,
    active: true
  },
  // PLACAS-MÃE XEON
  {
    id: "mb-x79-turbo",
    type: "motherboard",
    name: "Huananzhi X79 Turbo",
    brand: "Huananzhi",
    price: 399,
    specs: { slots: 4, maxRam: "64GB", pcie: "PCIe 3.0", m2Slots: 1, ecc: true, quadChannel: true },
    platform: "xeon",
    socket: "LGA2011",
    chipset: "X79",
    memoryType: "DDR3",
    formFactor: "ATX",
    stock: 8,
    active: true
  },
  {
    id: "mb-x99-tf",
    type: "motherboard",
    name: "Huananzhi X99-TF",
    brand: "Huananzhi",
    price: 549,
    specs: { slots: 8, maxRam: "256GB", pcie: "PCIe 3.0", m2Slots: 2, ecc: true, quadChannel: true },
    platform: "xeon",
    socket: "LGA2011-3",
    chipset: "X99",
    memoryType: "DDR4",
    formFactor: "ATX",
    stock: 6,
    active: true
  },
  // MEMÓRIA RAM DDR4
  {
    id: "ram-8gb-ddr4-3200",
    type: "ram",
    name: "Kingston Fury Beast 8GB DDR4 3200MHz",
    brand: "Kingston",
    price: 149,
    specs: { capacity: "8GB", speed: "3200MHz", latency: "CL16", modules: 1 },
    memoryType: "DDR4",
    stock: 20,
    active: true
  },
  {
    id: "ram-16gb-ddr4-3200",
    type: "ram",
    name: "Kingston Fury Beast 16GB DDR4 3200MHz",
    brand: "Kingston",
    price: 279,
    specs: { capacity: "16GB", speed: "3200MHz", latency: "CL16", modules: 1 },
    memoryType: "DDR4",
    stock: 15,
    active: true
  },
  {
    id: "ram-32gb-ddr4-3200-kit",
    type: "ram",
    name: "Kingston Fury Beast 32GB (2x16GB) DDR4 3200MHz",
    brand: "Kingston",
    price: 499,
    specs: { capacity: "32GB", speed: "3200MHz", latency: "CL16", modules: 2 },
    memoryType: "DDR4",
    stock: 10,
    active: true
  },
  // MEMÓRIA RAM DDR5
  {
    id: "ram-16gb-ddr5-5200",
    type: "ram",
    name: "Kingston Fury Beast 16GB DDR5 5200MHz",
    brand: "Kingston",
    price: 399,
    specs: { capacity: "16GB", speed: "5200MHz", latency: "CL40", modules: 1 },
    memoryType: "DDR5",
    stock: 8,
    active: true
  },
  {
    id: "ram-32gb-ddr5-5600-kit",
    type: "ram",
    name: "Kingston Fury Beast 32GB (2x16GB) DDR5 5600MHz",
    brand: "Kingston",
    price: 749,
    specs: { capacity: "32GB", speed: "5600MHz", latency: "CL36", modules: 2 },
    memoryType: "DDR5",
    stock: 5,
    active: true
  },
  // MEMÓRIA RAM DDR3 (XEON)
  {
    id: "ram-16gb-ddr3-ecc",
    type: "ram",
    name: "Samsung 16GB DDR3 1600MHz ECC REG",
    brand: "Samsung",
    price: 99,
    specs: { capacity: "16GB", speed: "1600MHz", ecc: true, registered: true, modules: 1 },
    memoryType: "DDR3",
    stock: 30,
    active: true
  },
  {
    id: "ram-32gb-ddr3-ecc-kit",
    type: "ram",
    name: "Samsung 32GB (2x16GB) DDR3 1600MHz ECC REG",
    brand: "Samsung",
    price: 179,
    specs: { capacity: "32GB", speed: "1600MHz", ecc: true, registered: true, modules: 2 },
    memoryType: "DDR3",
    stock: 20,
    active: true
  },
  // ARMAZENAMENTO SSD
  {
    id: "ssd-240gb-kingston",
    type: "storage",
    name: "Kingston A400 240GB SATA",
    brand: "Kingston",
    price: 129,
    specs: { capacity: "240GB", type: "SATA", read: "500MB/s", write: "350MB/s" },
    stock: 25,
    active: true
  },
  {
    id: "ssd-480gb-kingston",
    type: "storage",
    name: "Kingston A400 480GB SATA",
    brand: "Kingston",
    price: 199,
    specs: { capacity: "480GB", type: "SATA", read: "500MB/s", write: "450MB/s" },
    stock: 20,
    active: true
  },
  {
    id: "ssd-1tb-kingston-nv2",
    type: "storage",
    name: "Kingston NV2 1TB NVMe",
    brand: "Kingston",
    price: 399,
    specs: { capacity: "1TB", type: "NVMe", read: "3500MB/s", write: "2100MB/s" },
    stock: 12,
    active: true
  },
  {
    id: "ssd-2tb-samsung-980pro",
    type: "storage",
    name: "Samsung 980 PRO 2TB NVMe",
    brand: "Samsung",
    price: 899,
    specs: { capacity: "2TB", type: "NVMe Gen4", read: "7000MB/s", write: "5100MB/s" },
    stock: 5,
    active: true
  },
  // PLACAS DE VÍDEO
  {
    id: "gpu-gt1030",
    type: "gpu",
    name: "NVIDIA GeForce GT 1030 2GB",
    brand: "NVIDIA",
    price: 499,
    specs: { vram: "2GB GDDR5", baseClock: "1227MHz", boostClock: "1468MHz" },
    tdp: 30,
    gpuLength: 150,
    stock: 8,
    active: true
  },
  {
    id: "gpu-gtx1650",
    type: "gpu",
    name: "NVIDIA GeForce GTX 1650 4GB",
    brand: "NVIDIA",
    price: 999,
    specs: { vram: "4GB GDDR6", baseClock: "1410MHz", boostClock: "1590MHz" },
    tdp: 75,
    gpuLength: 200,
    stock: 6,
    active: true
  },
  {
    id: "gpu-rtx3060",
    type: "gpu",
    name: "NVIDIA GeForce RTX 3060 12GB",
    brand: "NVIDIA",
    price: 1899,
    specs: { vram: "12GB GDDR6", baseClock: "1320MHz", boostClock: "1777MHz", rayTracing: true, dlss: true },
    tdp: 170,
    gpuLength: 280,
    stock: 5,
    active: true
  },
  {
    id: "gpu-rtx4060",
    type: "gpu",
    name: "NVIDIA GeForce RTX 4060 8GB",
    brand: "NVIDIA",
    price: 2199,
    specs: { vram: "8GB GDDR6", baseClock: "1830MHz", boostClock: "2460MHz", rayTracing: true, dlss: 3 },
    tdp: 115,
    gpuLength: 240,
    stock: 4,
    active: true
  },
  {
    id: "gpu-rtx4070",
    type: "gpu",
    name: "NVIDIA GeForce RTX 4070 12GB",
    brand: "NVIDIA",
    price: 3299,
    specs: { vram: "12GB GDDR6X", baseClock: "1920MHz", boostClock: "2475MHz", rayTracing: true, dlss: 3 },
    tdp: 200,
    gpuLength: 290,
    stock: 3,
    active: true
  },
  {
    id: "gpu-rx6600",
    type: "gpu",
    name: "AMD Radeon RX 6600 8GB",
    brand: "AMD",
    price: 1299,
    specs: { vram: "8GB GDDR6", baseClock: "1626MHz", boostClock: "2491MHz" },
    tdp: 132,
    gpuLength: 235,
    stock: 5,
    active: true
  },
  {
    id: "gpu-rx7600",
    type: "gpu",
    name: "AMD Radeon RX 7600 8GB",
    brand: "AMD",
    price: 1799,
    specs: { vram: "8GB GDDR6", baseClock: "1720MHz", boostClock: "2655MHz" },
    tdp: 165,
    gpuLength: 260,
    stock: 4,
    active: true
  },
  // NOVAS PLACAS DE VÍDEO SOLICITADAS
  {
    id: "gpu-gtx550ti",
    type: "gpu",
    name: "NVIDIA GeForce GTX 550 Ti 1GB",
    brand: "NVIDIA",
    price: 199,
    specs: { vram: "1GB GDDR5", baseClock: "900MHz" },
    tdp: 116,
    gpuLength: 210,
    stock: 5,
    active: true
  },
  {
    id: "gpu-gtx750ti",
    type: "gpu",
    name: "NVIDIA GeForce GTX 750 Ti 2GB",
    brand: "NVIDIA",
    price: 299,
    specs: { vram: "2GB GDDR5", baseClock: "1020MHz" },
    tdp: 60,
    gpuLength: 170,
    stock: 8,
    active: true
  },
  {
    id: "gpu-gtx760",
    type: "gpu",
    name: "NVIDIA GeForce GTX 760 2GB",
    brand: "NVIDIA",
    price: 349,
    specs: { vram: "2GB GDDR5", baseClock: "980MHz" },
    tdp: 170,
    gpuLength: 241,
    stock: 4,
    active: true
  },
  {
    id: "gpu-gtx1660super",
    type: "gpu",
    name: "NVIDIA GeForce GTX 1660 Super 6GB",
    brand: "NVIDIA",
    price: 1199,
    specs: { vram: "6GB GDDR6", baseClock: "1530MHz" },
    tdp: 125,
    gpuLength: 229,
    stock: 6,
    active: true
  },
  {
    id: "gpu-rx470",
    type: "gpu",
    name: "AMD Radeon RX 470 4GB",
    brand: "AMD",
    price: 399,
    specs: { vram: "4GB GDDR5", baseClock: "926MHz" },
    tdp: 120,
    gpuLength: 240,
    stock: 5,
    active: true
  },
  {
    id: "gpu-rx580",
    type: "gpu",
    name: "AMD Radeon RX 580 8GB",
    brand: "AMD",
    price: 599,
    specs: { vram: "8GB GDDR5", baseClock: "1257MHz" },
    tdp: 185,
    gpuLength: 241,
    stock: 10,
    active: true
  },
  {
    id: "gpu-rx5600xt",
    type: "gpu",
    name: "AMD Radeon RX 5600 XT 6GB",
    brand: "AMD",
    price: 999,
    specs: { vram: "6GB GDDR6", baseClock: "1130MHz" },
    tdp: 150,
    gpuLength: 240,
    stock: 4,
    active: true
  },
  {
    id: "gpu-rx5700xt",
    type: "gpu",
    name: "AMD Radeon RX 5700 XT 8GB",
    brand: "AMD",
    price: 1299,
    specs: { vram: "8GB GDDR6", baseClock: "1605MHz" },
    tdp: 225,
    gpuLength: 270,
    stock: 3,
    active: true
  },
  // FONTES
  {
    id: "psu-400w-corsair",
    type: "psu",
    name: "Corsair CV400 400W 80+ Bronze",
    brand: "Corsair",
    price: 249,
    specs: { certification: "80+ Bronze", modular: false },
    wattage: 400,
    stock: 12,
    active: true
  },
  {
    id: "psu-500w-corsair",
    type: "psu",
    name: "Corsair CV500 500W 80+ Bronze",
    brand: "Corsair",
    price: 299,
    specs: { certification: "80+ Bronze", modular: false },
    wattage: 500,
    stock: 10,
    active: true
  },
  {
    id: "psu-650w-corsair",
    type: "psu",
    name: "Corsair RM650 650W 80+ Gold",
    brand: "Corsair",
    price: 549,
    specs: { certification: "80+ Gold", modular: true },
    wattage: 650,
    stock: 8,
    active: true
  },
  {
    id: "psu-750w-corsair",
    type: "psu",
    name: "Corsair RM750 750W 80+ Gold",
    brand: "Corsair",
    price: 649,
    specs: { certification: "80+ Gold", modular: true },
    wattage: 750,
    stock: 6,
    active: true
  },
  {
    id: "psu-850w-corsair",
    type: "psu",
    name: "Corsair RM850x 850W 80+ Gold",
    brand: "Corsair",
    price: 799,
    specs: { certification: "80+ Gold", modular: true },
    wattage: 850,
    stock: 4,
    active: true
  },
  // GABINETES
  {
    id: "case-pichau-revolt-x",
    type: "case",
    name: "Pichau Revolt X",
    brand: "Pichau",
    price: 249,
    specs: { fans: 3, glass: true, usb3: true },
    formFactor: "ATX",
    maxGpuLength: 330,
    stock: 10,
    active: true
  },
  {
    id: "case-redragon-grapple",
    type: "case",
    name: "Redragon Grapple",
    brand: "Redragon",
    price: 299,
    specs: { fans: 4, glass: true, usb3: true, rgb: true },
    formFactor: "ATX",
    maxGpuLength: 350,
    stock: 8,
    active: true
  },
  {
    id: "case-corsair-4000d",
    type: "case",
    name: "Corsair 4000D Airflow",
    brand: "Corsair",
    price: 549,
    specs: { fans: 2, glass: true, usb3: true, airflow: "high" },
    formFactor: "ATX",
    maxGpuLength: 360,
    stock: 5,
    active: true
  },
  {
    id: "case-nzxt-h510",
    type: "case",
    name: "NZXT H510",
    brand: "NZXT",
    price: 449,
    specs: { fans: 2, glass: true, usb3: true },
    formFactor: "ATX",
    maxGpuLength: 381,
    stock: 4,
    active: true
  },
  {
    id: "case-matrexx-40",
    type: "case",
    name: "Deepcool Matrexx 40",
    brand: "Deepcool",
    price: 199,
    specs: { fans: 1, glass: true, usb3: true },
    formFactor: "Micro-ATX",
    maxGpuLength: 320,
    stock: 12,
    active: true
  },
  // SISTEMAS OPERACIONAIS
  {
    id: "os-windows11-home",
    type: "os",
    name: "Windows 11 Home",
    brand: "Microsoft",
    price: 599,
    specs: { version: "Windows 11", edition: "Home", license: "OEM" },
    stock: 50,
    active: true
  },
  {
    id: "os-windows11-pro",
    type: "os",
    name: "Windows 11 Pro",
    brand: "Microsoft",
    price: 899,
    specs: { version: "Windows 11", edition: "Pro", license: "OEM" },
    stock: 30,
    active: true
  },
  {
    id: "os-linux",
    type: "os",
    name: "Linux (Ubuntu/Mint) - Gratuito",
    brand: "Open Source",
    price: 0,
    specs: { version: "Latest", edition: "Free", license: "GPL" },
    stock: 999,
    active: true
  }
];

export const getComponentsByType = (type: PCComponent["type"]) => 
  pcComponents.filter(c => c.type === type && c.active && c.stock > 0);

export const getCompatibleMotherboards = (cpu: PCComponent) => {
  return pcComponents.filter(c => 
    c.type === "motherboard" && 
    c.socket === cpu.socket && 
    c.platform === cpu.platform &&
    c.active && 
    c.stock > 0
  );
};

export const getCompatibleRAM = (motherboard: PCComponent) => {
  return pcComponents.filter(c => 
    c.type === "ram" && 
    c.memoryType === motherboard.memoryType &&
    c.active && 
    c.stock > 0
  );
};

export const getCompatibleCases = (motherboard: PCComponent, gpu?: PCComponent) => {
  const formFactorCompatibility: Record<string, string[]> = {
    "ATX": ["ATX", "E-ATX"],
    "Micro-ATX": ["ATX", "Micro-ATX", "E-ATX"],
    "Mini-ITX": ["ATX", "Micro-ATX", "Mini-ITX", "E-ATX"]
  };
  
  const compatibleFormFactors = formFactorCompatibility[motherboard.formFactor || "ATX"] || ["ATX"];
  
  return pcComponents.filter(c => {
    if (c.type !== "case" || !c.active || c.stock === 0) return false;
    if (!compatibleFormFactors.includes(c.formFactor || "ATX")) return false;
    if (gpu && c.maxGpuLength && gpu.gpuLength && gpu.gpuLength > c.maxGpuLength) return false;
    return true;
  });
};

export const calculateRequiredWattage = (cpu?: PCComponent, gpu?: PCComponent) => {
  const cpuTdp = cpu?.tdp || 0;
  const gpuTdp = gpu?.tdp || 0;
  const basePower = 100;
  const margin = 1.3;
  
  return Math.ceil((cpuTdp + gpuTdp + basePower) * margin);
};

export const getCompatiblePSUs = (cpu?: PCComponent, gpu?: PCComponent) => {
  const requiredWattage = calculateRequiredWattage(cpu, gpu);
  
  return pcComponents.filter(c => 
    c.type === "psu" && 
    c.wattage && 
    c.wattage >= requiredWattage &&
    c.active && 
    c.stock > 0
  ).sort((a, b) => (a.wattage || 0) - (b.wattage || 0));
};

export const platformInfo = {
  intel: {
    name: "Intel",
    description: "Processadores Intel Core de 12ª e 13ª geração. Excelente desempenho single-thread e gaming.",
    color: "#0071c5"
  },
  amd: {
    name: "AMD Ryzen",
    description: "Processadores AMD Ryzen 5000 e 7000. Ótimo custo-benefício e desempenho multi-thread.",
    color: "#ed1c24"
  },
  xeon: {
    name: "Intel Xeon",
    description: "Processadores para workstation. Custo-benefício excepcional com muitos núcleos. Ideal para renderização e trabalho.",
    color: "#00aeef"
  }
};
