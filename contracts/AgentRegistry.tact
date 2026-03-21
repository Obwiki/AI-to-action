import "@stdlib/deploy";

message RegisterAgent {
    agent: Address;
    metadataHash: Int as uint256;
}

message UpdateTrustScore {
    agent: Address;
    score: Int as uint32;
}

struct AgentRecord {
    metadataHash: Int as uint256;
    trustScore: Int as uint32;
}

contract AgentRegistry with Deployable {
    owner: Address;
    records: map<Address, AgentRecord>;

    init(owner: Address) {
        self.owner = owner;
        self.records = emptyMap();
    }

    receive(msg: RegisterAgent) {
        require(sender() == self.owner, "only owner");
        let previous = self.records.get(msg.agent);
        let trust = previous == null ? 0 : previous!!.trustScore;
        self.records.set(msg.agent, AgentRecord{ metadataHash: msg.metadataHash, trustScore: trust });
    }

    receive(msg: UpdateTrustScore) {
        require(sender() == self.owner, "only owner");
        let previous = self.records.get(msg.agent);
        let metadata = previous == null ? 0 : previous!!.metadataHash;
        self.records.set(msg.agent, AgentRecord{ metadataHash: metadata, trustScore: msg.score });
    }

    get fun getAgent(agent: Address): AgentRecord? {
        return self.records.get(agent);
    }
}
