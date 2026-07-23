import { inventoryData } from "./inventory-data";

console.log("Gateway entries:", inventoryData[1]?.gateway?.length || "no gateway in index 1", inventoryData[0]?.gateway?.length || "no gateway in index 0");

const gateways = inventoryData[0].gateway;
console.log(gateways.slice(0, 3).map(g => g.sensorid));
