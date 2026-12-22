import {DeviceType} from './DeviceType.js';

export class DeviceTile extends React.Component
{
	constructor(props) {
		super(props);
	}

	render() {
		const device = this.props.device;

		return (
			<li>
				<div className="icon">
					<DeviceType device={device} />
				</div>
				<div className="text">{device.device_name}</div>
			</li>
		);
	}
}
