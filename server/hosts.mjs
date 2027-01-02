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
  },
  grace_studio: {
    id: "grace_studio",
    name: "Grace",
    agentId: "agent_2001mba9bg7xfb68pec88scy5x3b",
    avatar: "/grace.svg"
  }
};

export function validHost(host) {
  return host === undefined || host === null || host === "" || (typeof host === "string" && Object.hasOwn(HOSTS, host));
}

export function hostFor(invite) {
  return invite && typeof invite.host === "string" && Object.hasOwn(HOSTS, invite.host) ? HOSTS[invite.host] : HOSTS.micah;
}
