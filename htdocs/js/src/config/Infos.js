import {API} from '../websocket/API.js';

export class Infos extends React.Component
{
	constructor(props) {
		super(props);

		this.state = {
			v_front: false,
			v_back: null,
			system_status: null
		};
	}

	componentDidMount() {
		fetch('/version').then(res => {
			res.text().then( version => {
				this.setState({v_front: version});
			});
		});

		API.instance.command('system', 'version').then(res => {
			this.setState({v_back: res});
		});

		API.instance.command('system', 'status').then(res => {
			this.setState({system_status: res});
		});
	}

	renderVersion() {
		const v_back = this.state.v_back;
		if(v_back===null)
			return;

		return (
			<React.Fragment>
				<dd>{this.state.v_back.core}</dd>
				<dt>OS ID</dt>
				<dd>{this.state.v_back.os_id}</dd>
				<dt>OS Version</dt>
				<dd>{this.state.v_back.os_version}</dd>
			</React.Fragment>
		);
	}

	renderStatus() {
		const system_status = this.state.system_status;
		if(system_status===null)
			return;

		return (
			<React.Fragment>
				<dt>Free RAM</dt>
				<dd>{(system_status.ram_free / system_status.ram_total * 100).toFixed(0)}&#160;%</dd>
				<dt>Free disk space</dt>
				<dd>{(system_status.disk_free / system_status.disk_total * 100).toFixed(0)}&#160;%</dd>
			</React.Fragment>
		);
	}

	render() {
		return (
			<dl className="cols2 highlight">
				<dt>Front version</dt>
				<dd>{this.state.v_front}</dd>
				<dt>Core version</dt>
				{this.renderVersion()}
				{this.renderStatus()}
			</dl>
		);
	}
}
