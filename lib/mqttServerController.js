const { Aedes } = require('aedes');
const net = require('node:net');
const { registerUsedResource } = require('./usedResources');
let mqttServer;

/**
 *
 */
class MqttServerController {
    /**
     *
     * @param adapter
     */
    constructor(adapter) {
        this.adapter = adapter;
    }

    /**
     *
     */
    async createMQTTServer() {
        try {
            const aedes = await Aedes.createBroker();
            mqttServer = net.createServer(aedes.handle);
            mqttServer.listen(this.adapter.config.mqttServerPort, this.adapter.config.mqttServerIPBind, () => {
                this.adapter.log.info(
                    `Starting MQTT-Server on IP ${this.adapter.config.mqttServerIPBind} and Port ${this.adapter.config.mqttServerPort}`,
                );
                const port = Number(this.adapter.config.mqttServerPort);
                const bind = this.adapter.config.mqttServerIPBind;
                registerUsedResource(this.adapter, 'tcpPort', bind ? { port, bind } : { port }).catch(() => {});
            });
        } catch (err) {
            this.adapter.log.error(err);
        }
    }

    /**
     *
     */
    closeServer() {
        if (mqttServer && !mqttServer.closed) {
            mqttServer.close();
        }
    }
}

module.exports = {
    MqttServerController,
};
