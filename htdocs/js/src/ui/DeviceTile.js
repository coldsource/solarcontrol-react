import {DeviceType} from './DeviceType.js';

export class DeviceTile extends React.Component
{
	constructor(props) {
		super(props);

		this.click = this.click.bind(this);
	}

	click(ev) {
		if(this.props.onClick!==undefined)
			this.props.onClick(ev);
	}

	render() {
		const device = this.props.device;

		return (
			<li onClick={this.click}>
				<div className="icon">
					<DeviceType device={device} />
				</div>
				<div className="text">{device.device_name}</div>
			</li>
		);
	}
}
