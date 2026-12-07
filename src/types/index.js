/**
 * Type definitions, Enums and Constants for Network Chef
 */

export const Layers = {
  APPLICATION: 5,
  TRANSPORT: 4,
  NETWORK: 3,
  DATALINK: 2,
  PHYSICAL: 1
};

export const LayerColors = {
  [Layers.APPLICATION]: '#29b6f6',
  [Layers.TRANSPORT]: '#2ecc71',
  [Layers.NETWORK]: '#f39c12',
  [Layers.DATALINK]: '#9b59b6',
  [Layers.PHYSICAL]: '#e74c3c'
};

export const TransportProtocol = {
  TCP: 'TCP',
  UDP: 'UDP'
};

export const PacketState = {
  ORDERING: 'ORDERING',
  SEGMENTING: 'SEGMENTING',
  ROUTING: 'ROUTING',
  IN_TRANSIT: 'IN_TRANSIT',
  COOKING: 'COOKING',
  ACK_RETURNING: 'ACK_RETURNING',
  COMPLETED: 'COMPLETED',
  DROPPED: 'DROPPED',
  CORRUPTED: 'CORRUPTED'
};

export const FaultType = {
  PACKET_LOSS: 'loss',
  BIT_CORRUPTION: 'corrupt',
  DUPLICATE: 'duplicate',
  REORDER: 'reorder',
  CONGESTION: 'congest'
};

export const Difficulty = {
  EASY: 'EASY', // 3 stages
  HARD: 'HARD'  // 5 stages
};

export const ActiveCharacter = {
  DANNY: 'DANNY',
  NOA: 'NOA',
  OMER: 'OMER'
};

export const NodeIDs = {
  TABLE_4: 'TABLE_4',
  EXPEDITER: 'EXPEDITER',
  HOSTESS: 'HOSTESS',
  ROUTER_1: 'ROUTER_1',
  ROUTER_2: 'ROUTER_2',
  CHEF: 'CHEF',
  CONVEYOR: 'CONVEYOR'
};
