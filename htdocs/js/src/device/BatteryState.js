import {App} from '../app/App.js';
import {API} from '../websocket/API.js';
import {Device} from '../websocket/Device.js';
import {SOC} from '../ui/SOC.js';
import {KW} from '../ui/KW.js';
import {Time} from '../ui/Time.js';
import {DeviceTile} from '../ui/DeviceTile.js';
import {Tooltip} from '../ui/Tooltip.js';

export class BatteryState extends React.Component
{
	constructor(props) {
		super(props);

		this.state = {
			devicebattery: null,
			devices: [],
		};

		this.reload_battery = this.reload_battery.bind(this);
		this.reload_devices = this.reload_devices.bind(this);
	}

	componentDidMount() {
		Device.instance.Subscribe('electrical', 'battery', this.reload_battery);
		Device.instance.Subscribe('electrical', 0, this.reload_devices);
	}

	componentWillUnmount() {
		Device.instance.Unsubscribe('electrical', 'battery', this.reload_battery);
		Device.instance.Unsubscribe('electrical', 0, this.reload_devices);
	}

	reload_battery(devicebattery) {
		this.setState({devicebattery: devicebattery});
	}

	reload_devices(devices) {
		this.setState({devices: devices});
	}

	calcLinearGradient(prct, angle, color = '51,201,85,1') {
		if(prct<1)
			return {};

		if(prct>100)
			prct = 100;

		return {background: `linear-gradient(${angle}deg, rgba(${color}) 0%, rgba(${color}) ${prct}%, rgba(255,255,255,1) ${prct + 2}%, rgba(255,255,255,1) 100%)`};
	}

	renderSOC() {
		return (
			<div className="soc" style={this.calcLinearGradient(this.state.devicebattery.soc, 90)}>
				<SOC value={this.state.devicebattery.soc} />
			</div>
		);
	}

	renderBatteryDevices() {
		return this.state.devices.map(device => {
			if(device.on_battery===undefined || !device.on_battery)
				return;

			if(device.device_type=='controller')
				return;

			return (
				<DeviceTile key={device.device_id} device={device} />
			);
		});
	}

	renderTemperature() {
		const battery = this.state.devicebattery;

		if(battery.temperature===null)
			return;

		return (
			<li>
				<Tooltip content="Battery temperature">
					<div className="icon">
						<i className="scf scf-thermometer"></i>
					</div>
					<div className="text">{battery.temperature.toFixed(1)}&#160;°C</div>
				</Tooltip>
			</li>
		);
	}

	renderEstimatedTime() {
		const battery = this.state.devicebattery;

		if(battery.estimated_time===null || battery.estimated_time===0)
			return;

		if(battery.estimated_time>=0)
		{
			return (
				<h2>
					Charging time <Time value={battery.estimated_time} />
				</h2>
			);
		}

		return (
			<h2>
				Discharging time <Time value={Math.abs(battery.estimated_time)} />
			</h2>
		);
	}

	renderOffloadState() {
		const battery = this.state.devicebattery;
		if(battery.device_config.offload===undefined)
			return;

		return (
			<li>
				<Tooltip content="Is offload allowed by the current SOC and configured parameters. If ON, devices will be switched on according to your offload configuration.">
					<div className="icon">
						<i className="scf scf-pv"></i>
					</div>
					<div className="text">{battery.offload_state=='allowed'?'Offload on':'Offload off'}</div>
				</Tooltip>
			</li>
		);
	}

	renderChargeRequired() {
		const battery = this.state.devicebattery;
		if(battery.device_config.charge===undefined)
			return;

		if(!battery.charge_required)
			return;

		return (
			<li>
				<Tooltip content="SOC is low and battery needs to be charged in the next configured period.">
					<div className="icon">
						<i className="scf scf-battery-bolt-charge"></i>
					</div>
					<div className="text">Charge required</div>
				</Tooltip>
			</li>
		);
	}

	renderState() {
		const battery = this.state.devicebattery;
		return (
			<li>
				<Tooltip content="Battery state, ie battery or grid">
					<div className="icon">
						<i className={"scf " + (battery.state=='battery'?'scf-battery':'scf-electricity')}></i>
					</div>
					<div className="text">{battery.state=='battery'?'Battery':'Grid'}</div>
				</Tooltip>
			</li>
		);
	}

	renderSOCState() {
		const battery = this.state.devicebattery;
		const soc_states = {
			float: {icon: 'scf-balance', label: 'Float'},
			charging: {icon: 'scf-battery-bolt-charge', label: 'Charging'},
			discharging: {icon: 'scf-battery-bolt-discharge', label: 'Discharging'},
			backup: {icon: 'scf-battery-bolt off', label: 'Backup'},
		};

		return (
			<li>
				<Tooltip content="SOC (State Of Charge) state. Can be charging, discharging, float (battery is maintained at current SOC), or backup if battery is too low">
					<div className="icon">
						<i className={"scf " + soc_states[battery.soc_state].icon}></i>
					</div>
					<div className="text">{soc_states[battery.soc_state].label}</div>
				</Tooltip>
			</li>
		);
	}

	renderBatteryVoltage() {
		const battery = this.state.devicebattery;
		return (
			<li>
				<Tooltip content="Battery voltage">
					<div className="icon">
						<i className="scf scf-battery-voltage"></i>
					</div>
					<div className="text">{battery.voltage.toFixed(2)}&#160;V</div>
				</Tooltip>
			</li>
		);
	}

	renderBatteryCurrent() {
		const battery = this.state.devicebattery;
		return (
			<li>
				<Tooltip content="Battery current. If charging, this is the current going from charger into the battery. If discharging, this is the current going from the battery to the inverter.">
					<div className="icon">
						<i className="scf scf-current-dc"></i>
					</div>
					<div className="text">{Math.abs(battery.current).toFixed(1)}&#160;A</div>
				</Tooltip>
			</li>
		);
	}

	renderBatteryPower() {
		const battery = this.state.devicebattery;
		const power = Math.abs(this.state.devicebattery.voltage * this.state.devicebattery.current);
		return (
			<li>
				<Tooltip content="If charging, this is the power delivered by the battery. If discharging this is the charging power.">
					<div className="icon">
						<i className="scf scf-bolt"></i>
					</div>
					<div className="text"><KW value={power} /></div>
				</Tooltip>
			</li>
		);
	}

	render() {
		if(this.state.devicebattery===null)
			return;

		const battery = this.state.devicebattery;
		const power = Math.abs(this.state.devicebattery.voltage * this.state.devicebattery.current);

		return (
			<div className="sc-batterystate">
				<div className="layout-header">
					<div className="summary">
						<h1>Battery</h1>
						{this.renderEstimatedTime()}
					</div>
					<div className="actions"></div>
				</div>
				{this.renderSOC()}
				<ul className="layout-tiles">
					{this.renderState()}
					{this.renderSOCState()}
					{this.renderBatteryVoltage()}
					{this.renderBatteryCurrent()}
					{this.renderBatteryPower()}
					{this.renderOffloadState()}
					{this.renderChargeRequired()}
					{this.renderTemperature()}
				</ul>
				<br /><br />
				<div className="layout-header">
					<div className="summary">
						<h1><i className="scf scf-sine"></i>&#160;Inverter output</h1>
					</div>
					<div className="actions"></div>
				</div>
				<dl>
					<dt>Power</dt>
					<dd><KW value={battery.power} /></dd>
					<dt>Voltage</dt>
					<dd>{battery.output_voltage.toFixed(1)}&#160;V</dd>
					<dt>Frequency</dt>
					<dd>{battery.output_frequency.toFixed(1)}&#160;Hz</dd>
				</dl>
				<br /><br />
				<div className="layout-header">
					<div className="summary">
						<h1><i className="scf scf-plug"></i>&#160;Devices on battery</h1>
					</div>
					<div className="actions"></div>
				</div>
				<ul className="layout-tiles">
					{this.renderBatteryDevices()}
				</ul>
			</div>
		);
	}
}
