import {Device as ProtocolDevice} from '../websocket/Device.js';
import {API} from '../websocket/API.js';
import {SelectDeviceType} from '../ui/SelectDeviceType.js';
import {DeviceElectrical} from './DeviceElectrical.js';
import {ControlOnOff} from '../ui/ControlOnOff.js';
import {KW} from '../ui/KW.js';
import {SOC} from '../ui/SOC.js';
import {Temperature} from '../ui/Temperature.js';
import {Time} from '../ui/Time.js';
import {Subscreen} from '../ui/Subscreen.js';
import {DragDropZone} from '../ui/DragDropZone.js';

export class DevicesElectrical extends React.Component
{
	constructor(props) {
		super(props);

		this.state = {
			devices: [],
			editing: false,
			creating: false,
			prio: false,
			device_type: "",
		};

		self.CATEGORY_PASSIVE = 2;

		this.interval = null;

		this.changeDeviceType = this.changeDeviceType.bind(this);
		this.changePrio = this.changePrio.bind(this);
		this.close = this.close.bind(this);
		this.reload = this.reload.bind(this);
	}

	componentDidMount() {
		ProtocolDevice.instance.Subscribe('electrical', 0, this.reload);
	}

	componentWillUnmount() {
		ProtocolDevice.instance.Unsubscribe('electrical', 0, this.reload);
	}

	reload(devices) {
		this.setState({devices: devices});
	}

	changeDeviceType(ev) {
		this.setState({creating: false, editing: 0, device_type: ev.target.value});
	}

	close() {
		this.setState({editing: false, creating: false});
	}

	edit(id) {
		this.setState({editing: id});
	}

	setManualState(id, state) {
		API.instance.command('deviceelectrical', 'setstate', {device_id: id, state: state});
	}

	renderPower(power) {
		if(power<0)
			return;

		return (
			<li><i className="scf scf-bolt" /> <KW value={power} /></li>
		);
	}

	renderSOC(device) {
		if(device.device_type!='battery')
			return;

		return (
			<React.Fragment>
				<li><SOC value={device.soc} /> {device.soc_state=='charging'?(<i className="scf scf-bolt" />):''}</li>
				<li>{device.voltage.toFixed(2)}V</li>
			</React.Fragment>
		);
	}

	renderTemperature(device) {
		if(device.temperature===undefined || device.temperature===null)
			return;

		return (
			<li><i className="scf scf-thermometer" /> <Temperature value={device.temperature} /></li>
		);
	}

	renderManualRemaining(device) {
		if(device.manual_timeout===undefined || device.manual_timeout==0)
			return;

		if(device.manual_elapsed===undefined || device.manual_elapsed==0)
			return;

		let remaining_seconds = (device.manual_timeout - device.manual_elapsed);
		if(remaining_seconds<=0)
			return;

		return (
			<React.Fragment>
				<li><i className="scf scf-hand" /> <Time value={remaining_seconds} seconds={true} /></li>
			</React.Fragment>
		);
	}

	getAllDevices() {
		let devices = [...this.state.devices];

		return devices.sort((dev1, dev2) => {
			if(dev1.device_name.toUpperCase()<dev2.device_name.toUpperCase())
				return -1;
			return 1;
		});
	}

	getOnOffDevices() {
		let devices = [...this.state.devices];

		devices = devices.filter(device => device.device_category==1);
		return devices.sort((dev1, dev2) => {
			if(dev1.device_config.prio<dev2.device_config.prio)
				return -1;
			return 1;
		});
	}

	renderAction(device) {
		if(device.device_category==self.CATEGORY_PASSIVE)
			return;

		if(device.device_type=='battery')
		{
			if(device.state=='battery')
				return (<i className="scf scf-battery" />);
			return (<i className="scf scf-electricity" />);
		}

		return (
			<ControlOnOff device_id={device.device_id} state={device.state} type={device.device_type} />
		);
	}

	renderDevices(mode = 'list') {
		let devices;

		if(mode=='list')
			devices = this.getAllDevices();
		else if(mode=='prio')
			devices = this.getOnOffDevices();

		return devices.map(device => {
			let cl_auto = 'scf-sun';
			let lbl_auto = 'AUTO';
			if(device.device_type=='passive')
			{
				cl_auto = 'scf-meter';
				lbl_auto = 'METER';
			}
			else if(device.device_type=='battery')
			{
				cl_auto = 'scf-battery';
				lbl_auto = 'BATTERY';
			}

			let cl_manual = 'scf-hand';
			let lbl_manual = 'MANUAL';
			if(device.manual_timeout!==undefined && device.manual_timeout>0)
			{
				cl_manual = 'scf-spinner';
				lbl_manual = 'PROG';
			}

			return (
				<div key={device.device_id} className="device">
					<div className="type">
						<div className="icon">
							<i className={"scf " + ((device.manual)?cl_manual:cl_auto)} onClick={mode=='list'?(() => { if(device.manual) this.setManualState(device.device_id, "auto") }):(() => {})} />
						</div>
						<div className="text">
							{((device.manual)?lbl_manual:lbl_auto)}
						</div>
					</div>
					<div>
						<span className="name" onClick={ mode=='list'?(() => this.edit(device.device_id)):(() => {}) }>
							{device.device_name}
							{!device.enabled?(<span className="notice"> (disabled)</span>):''}
						</span>
						<ul>
							{this.renderPower(device.power)}
							{this.renderSOC(device)}
							{this.renderTemperature(device)}
							{this.renderManualRemaining(device)}
						</ul>
						{device.offline?(<div className="offline" onClick={ mode=='list'?(() => this.edit(device.device_id)):(() => {}) }>OFFLINE</div>):''}
					</div>
					<div className="action">
						{this.renderAction(device)}
					</div>
				</div>
			);
		});
	}

	renderDeviceType() {
		return (
			<Subscreen title="New device type" onClose={() => this.setState({creating: false})}>
				<SelectDeviceType name="device_type" value="" onChange={this.changeDeviceType} />
			</Subscreen>
		);
	}

	changePrio(ev) {
		let devices = this.getOnOffDevices();
		const moved_device = devices[ev.from];
		devices.splice(ev.from, 1);
		if(ev.from<ev.to)
			devices.splice(ev.to-1, 0, moved_device);
		else
			devices.splice(ev.to, 0, moved_device);

		let params = {};
		for(let i=0; i<devices.length; i++)
		{
			const device = devices[i];
			params[device.device_id] = i + 1;
		}

		API.instance.command('deviceelectrical', 'setprio', params);
	}

	render() {
		if(this.state.editing!==false)
			return (<DeviceElectrical id={this.state.editing} device_type={this.state.device_type} onClose={this.close} />);

		if(this.state.creating)
			return this.renderDeviceType();

		if(this.state.prio)
		{
			return (
				<div className="sc-devices">
					<div className="layout-header">
						<div className="summary">
							<h2>Set devices offload priority (first is most prioritary)</h2>
						</div>
						<div className="actions">
							<i className="scf scf-cross" onClick={ () => this.setState({prio: false}) }></i>
						</div>
					</div>
					<DragDropZone items={this.renderDevices('prio')} onChange={this.changePrio} />
				</div>
			);
		}

		return (
			<div className="sc-devices">
				<div className="layout-header">
					<div className="summary">
						<h1>Electrical devices</h1>
						<h2>{this.state.devices.length} devices</h2>
					</div>
					<div className="actions">
						<i className="scf scf-priority" onClick={ () => this.setState({prio: true}) }></i>
						<i className="scf scf-plus" onClick={ () => this.setState({creating: true}) }></i>
					</div>
				</div>
				<div className="list">
					{this.renderDevices()}
				</div>
			</div>
		);
	}
}
