// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract EmploymentCredentials {
    struct Credential {
        address employee;
        string employerName;
        string jobTitle;
        uint256 startDate;
        uint256 endDate;
        string metadataURI;
        address employer; // explicitly store employer address
    }

    // Maps employee address to their credentials
    mapping(address => Credential[]) private credentials;

    // Maps employer to list of employees (for employer dashboard)
    mapping(address => address[]) private employerEmployees;

    // Event logs all details including tx context
    event CredentialIssuedDetailed(
        address indexed employee,
        address indexed employer,
        uint256 credentialIndex,
        string employerName,
        string jobTitle,
        uint256 startDate,
        uint256 endDate,
        string metadataURI
    );

    function issueCredential(
        address _employee,
        string memory _employerName,
        string memory _jobTitle,
        uint256 _startDate,
        uint256 _endDate,
        string memory _metadataURI
    ) public {
        Credential memory credential = Credential({
            employee: _employee,
            employerName: _employerName,
            jobTitle: _jobTitle,
            startDate: _startDate,
            endDate: _endDate,
            metadataURI: _metadataURI,
            employer: msg.sender
        });
        credentials[_employee].push(credential);

        // Log for employer dashboard
        employerEmployees[msg.sender].push(_employee);

        emit CredentialIssuedDetailed(
            _employee,
            msg.sender,
            credentials[_employee].length - 1,
            _employerName,
            _jobTitle,
            _startDate,
            _endDate,
            _metadataURI
        );
    }

    function getCredentialCount(address _employee) public view returns (uint256) {
        return credentials[_employee].length;
    }

    function getCredential(address _employee, uint256 index) public view returns (
        address, string memory, string memory, uint256, uint256, string memory, address
    ) {
        require(index < credentials[_employee].length, "Invalid index");
        Credential storage cred = credentials[_employee][index];
        return (
            cred.employee, cred.employerName, cred.jobTitle,
            cred.startDate, cred.endDate, cred.metadataURI, cred.employer
        );
    }

    function getEmployeesForEmployer(address _employer) public view returns (address[] memory) {
        return employerEmployees[_employer];
    }
}
