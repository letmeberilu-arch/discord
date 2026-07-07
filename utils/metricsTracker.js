const MAX_POINTS = 20;

const history = {
  ping: [],
  cpu: [],
  memory: [],
  timestamps: [],
};

function recordMetrics(ping, cpuPercent, memPercent) {
  history.ping.push(ping);
  history.cpu.push(cpuPercent);
  history.memory.push(memPercent);
  history.timestamps.push(Date.now());

  if (history.ping.length > MAX_POINTS) {
    history.ping.shift();
    history.cpu.shift();
    history.memory.shift();
    history.timestamps.shift();
  }
}

function getHistory() {
  return { ...history };
}

module.exports = { recordMetrics, getHistory, MAX_POINTS };
