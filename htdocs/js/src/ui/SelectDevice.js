import {Device} from '../websocket/Device.js';
import {DeviceTile} from './DeviceTile.js';

export class SelectDevice extends React.Component
{
	constructor(props) {
		super(props);

		this.state = {
			devices: []
		};
	}

	componentDidMount() {
		if(this.props.type===undefined)
			return console.error("Missing device type");

		let devices = [];
		if(this.props.type=='energy')
			devices = devices.concat(Device.instance.GetElectrical());

		this.setState({devices: devices});
	}

	renderDevices() {
		return this.state.devices.sort((dev1, dev2) => {
			if(dev1.device_name.toUpperCase()<dev2.device_name.toUpperCase())
				return -1;
			return 1;
		}).map(device => {
			return (
				<DeviceTile key={device.device_id} device={device} onClick={ () => this.props.onChange({target: {name: this.props.name, value: {id: device.device_id, name: device.device_name}}}) } />
			);
		});
	}

	render() {
		return (
			<ul className="layout-tiles">
				{this.renderDevices()}
			</ul>
		);
	}
}
