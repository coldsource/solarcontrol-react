export class DeviceType extends React.Component
{
	constructor(props) {
		super(props);
	}

	render() {
		console.log(this.props.device.device_type);
		console.log(DeviceType.types[this.props.device.device_type]);
		return (
			<i className={"scf " + DeviceType.types[this.props.device.device_type].icon}></i>
		);
	}
}

DeviceType.types = {
	timerange: {icon: 'scf-plug2', label: 'Timerange'},
	heater: {icon: 'scf-heater', label: 'Heater'},
	heatpump: {icon: 'scf-heat-pump', label: 'Heat Pump'},
	cooler: {icon: 'scf-snow', label: 'Cooler'},
	cmv: {icon: 'scf-fan', label: 'CMV'},
	passive: {icon: 'scf-meter', label: 'Passive'},
	battery: {icon: 'scf-battery', label: 'Battery'},
	controller: {icon: 'scf-battery-grid', label: 'Controller'},
}
