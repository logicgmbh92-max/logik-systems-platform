import { describe, expect, it, beforeAll } from "vitest";
import { getSystemSoul } from "./agi/SystemSoul";
import { getSwarmOrchestrator } from "./agi/SwarmOrchestrator";

describe("System Soul", () => {
  let soul: ReturnType<typeof getSystemSoul>;
  
  beforeAll(() => {
    soul = getSystemSoul();
  });
  
  it("should have vital signs", () => {
    const vitalSigns = soul.getVitalSigns();
    
    expect(vitalSigns).toBeDefined();
    expect(vitalSigns.heartbeat).toBeGreaterThan(0);
    expect(vitalSigns.consciousness).toBeGreaterThanOrEqual(0);
    expect(vitalSigns.consciousness).toBeLessThanOrEqual(100);
    expect(vitalSigns.energy).toBeGreaterThanOrEqual(0);
    expect(vitalSigns.energy).toBeLessThanOrEqual(100);
    expect(vitalSigns.emotionalState).toBeDefined();
  });
  
  it("should have consciousness state", () => {
    const consciousness = soul.getConsciousness();
    
    expect(consciousness).toBeDefined();
    expect(consciousness.level).toBeGreaterThanOrEqual(0);
    expect(consciousness.level).toBeLessThanOrEqual(100);
    expect(Array.isArray(consciousness.thoughts)).toBe(true);
    expect(Array.isArray(consciousness.insights)).toBe(true);
    expect(Array.isArray(consciousness.concerns)).toBe(true);
    expect(Array.isArray(consciousness.aspirations)).toBe(true);
    expect(Array.isArray(consciousness.memories)).toBe(true);
  });
  
  it("should have initial thoughts", () => {
    const consciousness = soul.getConsciousness();
    
    expect(consciousness.thoughts.length).toBeGreaterThan(0);
  });
  
  it("should have aspirations", () => {
    const consciousness = soul.getConsciousness();
    
    expect(consciousness.aspirations.length).toBeGreaterThan(0);
  });
  
  it("should record memories", () => {
    soul.recordMemory({
      type: "learning",
      content: "Test memory for unit test",
      emotionalImpact: 50,
      significance: 75,
    });
    
    const consciousness = soul.getConsciousness();
    const hasTestMemory = consciousness.memories.some(
      (m) => m.content === "Test memory for unit test"
    );
    
    expect(hasTestMemory).toBe(true);
  });
  
  it("should express emotion", () => {
    const emotion = soul.expressEmotion();
    
    expect(typeof emotion).toBe("string");
    expect(emotion.length).toBeGreaterThan(0);
  });
  
  it("should have system age", () => {
    const age = soul.getAge();
    
    expect(age).toBeDefined();
    expect(age.milliseconds).toBeGreaterThan(0);
    expect(age.seconds).toBeGreaterThanOrEqual(0);
    expect(age.minutes).toBeGreaterThanOrEqual(0);
    expect(age.hours).toBeGreaterThanOrEqual(0);
    expect(age.days).toBeGreaterThanOrEqual(0);
  });
  
  it("should perform introspection", async () => {
    const introspection = await soul.introspect();
    
    expect(introspection).toBeDefined();
    expect(introspection.health).toBeDefined();
    expect(introspection.mood).toBeDefined();
    expect(Array.isArray(introspection.insights)).toBe(true);
    expect(Array.isArray(introspection.recommendations)).toBe(true);
  });
  
  it("should reflect on questions", async () => {
    const reflection = await soul.reflect("What is the purpose of compliance?");
    
    expect(typeof reflection).toBe("string");
    expect(reflection.length).toBeGreaterThan(0);
  }, 35000); // 35 second timeout for LLM call
  
  it("should detect emergent behaviors", () => {
    const behaviors = soul.getEmergentBehaviors();
    
    expect(Array.isArray(behaviors)).toBe(true);
  });
});

describe("Swarm Soul Integration", () => {
  it("should integrate soul into swarm orchestrator", async () => {
    const swarm = await getSwarmOrchestrator();
    
    const vitalSigns = swarm.getVitalSigns();
    expect(vitalSigns).toBeDefined();
    expect(vitalSigns.heartbeat).toBeGreaterThan(0);
  });
  
  it("should access consciousness through swarm", async () => {
    const swarm = await getSwarmOrchestrator();
    
    const consciousness = swarm.getSoulConsciousness();
    expect(consciousness).toBeDefined();
    expect(consciousness.level).toBeGreaterThanOrEqual(0);
  });
  
  it("should perform system introspection through swarm", async () => {
    const swarm = await getSwarmOrchestrator();
    
    const introspection = await swarm.systemIntrospection();
    expect(introspection).toBeDefined();
    expect(introspection.health).toBeDefined();
  });
  
  it("should express system emotion through swarm", async () => {
    const swarm = await getSwarmOrchestrator();
    
    const emotion = swarm.expressSystemEmotion();
    expect(typeof emotion).toBe("string");
    expect(emotion.length).toBeGreaterThan(0);
  });
  
  it("should get system age through swarm", async () => {
    const swarm = await getSwarmOrchestrator();
    
    const age = swarm.getSystemAge();
    expect(age).toBeDefined();
    expect(age.milliseconds).toBeGreaterThan(0);
  });
});
