export const HOSTS = {
  micah: {
    id: "micah",
    name: "Micah Hart",
    agentId: "agent_2401mb1p61mqf34vcmb7r7hc5wrq",
    avatar: "/micah-hart.svg"
  },
  grace: {
    id: "grace",
    name: "Grace",
    agentId: "agent_1701mba8mb3eezr909fayk6fgcpx",
    avatar: "/grace.svg"
  }
};

export function validHost(host) {
  return host === undefined || host === null || host === "" || host === "micah" || host === "grace";
}

export function hostFor(invite) {
  return invite && invite.host === "grace" ? HOSTS.grace : HOSTS.micah;
}
